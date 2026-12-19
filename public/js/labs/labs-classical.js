// 格物天枢 · QuantaForge — 9 Classical Physics Interactive Simulation Labs
// Covers Mechanics, Electromagnetism, Optics, Thermodynamics, Statistical Physics & Fluid Dynamics

import {
  createLabShell,
  readThemePalette,
  setupCanvasContext,
  bindThemeAndResize,
  mulberry32,
} from './lab-kit.js';

function clamp(v, lo, hi) {
  return Math.max(lo, Math.min(hi, v));
}

function drawArrow(ctx, x1, y1, x2, y2, color, headLen = 7, lw = 2) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy);
  if (len < 1e-3) return;
  const ang = Math.atan2(dy, dx);
  ctx.save();
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = lw;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x2, y2);
  ctx.lineTo(x2 - headLen * Math.cos(ang - 0.42), y2 - headLen * Math.sin(ang - 0.42));
  ctx.lineTo(x2 - headLen * Math.cos(ang + 0.42), y2 - headLen * Math.sin(ang + 0.42));
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawSpring(ctx, x1, y1, x2, y2, coils, amp, color, lw = 1.6) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy);
  if (len < 6) return;
  const ux = dx / len;
  const uy = dy / len;
  const nx = -uy;
  const ny = ux;
  const lead = Math.min(10, len * 0.14);
  const body = len - 2 * lead;
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = lw;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x1 + ux * lead, y1 + uy * lead);
  const segs = coils * 2;
  for (let i = 1; i <= segs; i += 1) {
    const t = i / (segs + 1);
    const s = i % 2 === 1 ? 1 : -1;
    const px = x1 + ux * (lead + body * t) + nx * amp * s;
    const py = y1 + uy * (lead + body * t) + ny * amp * s;
    ctx.lineTo(px, py);
  }
  ctx.lineTo(x2 - ux * lead, y2 - uy * lead);
  ctx.lineTo(x2, y2);
  ctx.stroke();
  ctx.restore();
}

// ============================================================================
// 1. coupled_osc — 双摆锤耦合简正模与阻尼受迫共振
// ============================================================================
function mountCoupledOsc(containerEl, hostApi = null) {
  const isNoDamping = () => Boolean(hostApi?.getCfFlags?.()?.no_damping);
  const shell = createLabShell(containerEl, {
    title: '双摆锤耦合简正模与阻尼受迫共振',
    badge: 'MEC-02 · 简正模 / 共振',
    formula:
      '\\omega_1 = \\omega_0,\\quad \\omega_2 = \\omega_0\\sqrt{1+2\\kappa},\\quad |H(\\omega_d)| = \\frac{1}{\\sqrt{(\\omega_0^2-\\omega_d^2)^2+(2\\zeta\\omega_0\\omega_d)^2}}',
    hint: '点击切换初始模态：当仅拉动左侧摆锤时，系统处于同相模 ω₁ 与反相模 ω₂ 的线性叠加态，机械能在两摆之间周期性拍频转移；调节耦合比 κ 可见右侧幅频曲线分裂出双共振峰。',
  });

  let kappa = 0.28; // kc / k0
  let zeta = 0.08;
  let driveRatio = 1.0; // wd / w0
  let mode = 'beat'; // 'beat' | 'inphase' | 'antiphase'
  let paused = false;

  const w0 = 2.6;
  let x1 = 1.0;
  let v1 = 0;
  let x2 = 0.0;
  let v2 = 0;
  let simT = 0;
  const hist1 = [];
  const hist2 = [];
  const MAX_HIST = 140;

  function resetMode(nextMode) {
    mode = nextMode;
    simT = 0;
    hist1.length = 0;
    hist2.length = 0;
    if (mode === 'inphase') {
      x1 = 0.9;
      x2 = 0.9;
      v1 = 0;
      v2 = 0;
    } else if (mode === 'antiphase') {
      x1 = 0.9;
      x2 = -0.9;
      v1 = 0;
      v2 = 0;
    } else {
      x1 = 1.0;
      x2 = 0.0;
      v1 = 0;
      v2 = 0;
    }
  }

  shell.controlsEl.innerHTML = `
    <div class="af-sb-ctrl">
      <label>耦合比 κ = k_c/k₀</label>
      <input type="range" min="0.06" max="0.80" step="0.02" value="${kappa}" data-c="kappa">
      <span class="af-sb-val" data-v="kappa">${kappa.toFixed(2)}</span>
    </div>
    <div class="af-sb-ctrl">
      <label>阻尼比 ζ</label>
      <input type="range" min="0.02" max="0.35" step="0.01" value="${zeta}" data-c="zeta">
      <span class="af-sb-val" data-v="zeta">${zeta.toFixed(2)}</span>
    </div>
    <div class="af-sb-ctrl">
      <label>驱动频比 ω_d/ω₀</label>
      <input type="range" min="0.30" max="2.10" step="0.02" value="${driveRatio}" data-c="wd">
      <span class="af-sb-val" data-v="wd">${driveRatio.toFixed(2)}</span>
    </div>
    <div class="af-sb-presets">
      <button type="button" class="af-sb-btn is-active" data-mode="beat">拍频叠加</button>
      <button type="button" class="af-sb-btn" data-mode="inphase">同相模 ω₁</button>
      <button type="button" class="af-sb-btn" data-mode="antiphase">反相模 ω₂</button>
      <button type="button" class="af-sb-btn" data-c="pause">暂停</button>
    </div>
  `;

  function stepPhysics(dt) {
    const cfNoDamp = isNoDamping();
    // RK4 for coupled undamped/weakly damped free normal-mode display
    const cFree = cfNoDamp ? 0 : Math.min(0.03, zeta * 0.12);
    const w0sq = w0 * w0;
    const wd = driveRatio * w0;
    const driveAmp = cfNoDamp ? 1.45 : 0;
    const deriv = (a1, b1, a2, b2, tNow) => {
      const fDrive = driveAmp ? driveAmp * Math.cos(wd * tNow) : 0;
      const acc1 = -w0sq * a1 - kappa * w0sq * (a1 - a2) - 2 * cFree * w0 * b1 + fDrive;
      const acc2 = -w0sq * a2 - kappa * w0sq * (a2 - a1) - 2 * cFree * w0 * b2;
      return [b1, acc1, b2, acc2];
    };
    const sub = 4;
    const h = dt / sub;
    for (let i = 0; i < sub; i += 1) {
      const k1 = deriv(x1, v1, x2, v2, simT);
      const k2 = deriv(x1 + 0.5 * h * k1[0], v1 + 0.5 * h * k1[1], x2 + 0.5 * h * k1[2], v2 + 0.5 * h * k1[3], simT + 0.5 * h);
      const k3 = deriv(x1 + 0.5 * h * k2[0], v1 + 0.5 * h * k2[1], x2 + 0.5 * h * k2[2], v2 + 0.5 * h * k2[3], simT + 0.5 * h);
      const k4 = deriv(x1 + h * k3[0], v1 + h * k3[1], x2 + h * k3[2], v2 + h * k3[3], simT + h);
      x1 += (h / 6) * (k1[0] + 2 * k2[0] + 2 * k3[0] + k4[0]);
      v1 += (h / 6) * (k1[1] + 2 * k2[1] + 2 * k3[1] + k4[1]);
      x2 += (h / 6) * (k1[2] + 2 * k2[2] + 2 * k3[2] + k4[2]);
      v2 += (h / 6) * (k1[3] + 2 * k2[3] + 2 * k3[3] + k4[3]);
      simT += h;
    }
    if (cfNoDamp && Math.hypot(x1, x2) > 4.2) {
      // Keep runaway resonance visually cycling cleanly after hitting saturation
      x1 *= 0.28;
      v1 *= 0.28;
      x2 *= 0.28;
      v2 *= 0.28;
    }
    // Gentle energy refresh if free motion decayed too low
    const energy = x1 * x1 + x2 * x2 + (v1 * v1 + v2 * v2) / w0sq;
    if (!cfNoDamp && energy < 0.08) {
      resetMode(mode);
    }
    hist1.push(x1);
    hist2.push(x2);
    if (hist1.length > MAX_HIST) {
      hist1.shift();
      hist2.shift();
    }
  }

  function coupledResponseAmp(r, overrideZeta = null) {
    // Forced response of mass 1 when driven on mass 1:
    // H1(r) = 0.5 * (1/(1 - r^2 + i 2 zeta r) + 1/(1 + 2 kappa - r^2 + i 2 zeta r))
    const effZ = overrideZeta !== null ? overrideZeta : isNoDamping() ? 0.0005 : zeta;
    const re1 = 1 - r * r;
    const im1 = 2 * effZ * r;
    const d1 = re1 * re1 + im1 * im1;
    const re2 = 1 + 2 * kappa - r * r;
    const im2 = 2 * effZ * r;
    const d2 = re2 * re2 + im2 * im2;
    const rr = 0.5 * (re1 / Math.max(1e-8, d1) + re2 / Math.max(1e-8, d2));
    const ii = 0.5 * (-im1 / Math.max(1e-8, d1) - im2 / Math.max(1e-8, d2));
    return Math.hypot(rr, ii);
  }

  function draw() {
    const { ctx, width, height } = setupCanvasContext(shell.canvas);
    const pal = readThemePalette();
    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = pal.bg;
    ctx.fillRect(0, 0, width, height);

    const splitX = Math.round(width * 0.5);

    // Divider
    ctx.strokeStyle = pal.grid;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(splitX, 10);
    ctx.lineTo(splitX, height - 10);
    ctx.stroke();

    // ---- LEFT PANEL: Twin Coupled Pendulums + Time-Series Trace ----
    const topBarY = 26;
    const piv1X = splitX * 0.34;
    const piv2X = splitX * 0.66;
    const rodLen = Math.min(115, height * 0.4);
    const maxAngle = 0.34;
    const th1 = clamp(x1, -1.35, 1.35) * maxAngle;
    const th2 = clamp(x2, -1.35, 1.35) * maxAngle;
    const b1x = piv1X + rodLen * Math.sin(th1);
    const b1y = topBarY + rodLen * Math.cos(th1);
    const b2x = piv2X + rodLen * Math.sin(th2);
    const b2y = topBarY + rodLen * Math.cos(th2);

    // Support beam
    ctx.strokeStyle = pal.axis;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(piv1X - 42, topBarY);
    ctx.lineTo(piv2X + 42, topBarY);
    ctx.stroke();

    // Rods
    ctx.strokeStyle = pal.ink2;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(piv1X, topBarY);
    ctx.lineTo(b1x, b1y);
    ctx.moveTo(piv2X, topBarY);
    ctx.lineTo(b2x, b2y);
    ctx.stroke();

    // Coupling spring at 62% of rod
    const sp1x = piv1X + rodLen * 0.62 * Math.sin(th1);
    const sp1y = topBarY + rodLen * 0.62 * Math.cos(th1);
    const sp2x = piv2X + rodLen * 0.62 * Math.sin(th2);
    const sp2y = topBarY + rodLen * 0.62 * Math.cos(th2);
    drawSpring(ctx, sp1x, sp1y, sp2x, sp2y, 7, 5, pal.amber, 1.8);

    // Bobs
    ctx.fillStyle = pal.accent;
    ctx.beginPath();
    ctx.arc(b1x, b1y, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = pal.bg;
    ctx.font = '700 10px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('1', b1x, b1y + 3.5);

    ctx.fillStyle = pal.crimson;
    ctx.beginPath();
    ctx.arc(b2x, b2y, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = pal.bg;
    ctx.fillText('2', b2x, b2y + 3.5);

    // Time-series waveform at bottom-left
    const waveTop = topBarY + rodLen + 28;
    const waveBot = height - 18;
    const waveMid = (waveTop + waveBot) * 0.5;
    const waveAmp = Math.max(14, (waveBot - waveTop) * 0.42);
    const waveL = 16;
    const waveR = splitX - 16;

    ctx.strokeStyle = pal.grid;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(waveL, waveMid);
    ctx.lineTo(waveR, waveMid);
    ctx.stroke();

    const drawTrace = (arr, color) => {
      if (arr.length < 2) return;
      ctx.strokeStyle = color;
      ctx.lineWidth = 1.7;
      ctx.beginPath();
      for (let i = 0; i < arr.length; i += 1) {
        const px = waveL + (i / (MAX_HIST - 1)) * (waveR - waveL);
        const py = waveMid - clamp(arr[i], -1.25, 1.25) * waveAmp;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
    };
    drawTrace(hist1, pal.accent);
    drawTrace(hist2, pal.crimson);

    ctx.fillStyle = pal.ink2;
    ctx.font = '600 11px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('耦合双摆与拍频时域轨迹 x₁(t), x₂(t)', 14, 16);

    // ---- RIGHT PANEL: Forced Resonance Frequency-Response Curve ----
    const pL = splitX + 38;
    const pR = width - 16;
    const pT = 30;
    const pB = height - 30;
    const rMin = 0.2;
    const rMax = 2.2;
    const yMax = 8.5;
    const toRX = (r) => pL + ((r - rMin) / (rMax - rMin)) * (pR - pL);
    const toRY = (amp) => pB - (clamp(amp, 0, yMax) / yMax) * (pB - pT);

    // Grid
    ctx.strokeStyle = pal.grid;
    ctx.lineWidth = 1;
    for (const gv of [2, 4, 6, 8]) {
      const py = toRY(gv);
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

    // Eigenfrequency vertical dashed lines
    const r1 = 1.0;
    const r2 = Math.sqrt(1 + 2 * kappa);
    ctx.save();
    ctx.setLineDash([4, 3]);
    ctx.strokeStyle = pal.emerald;
    ctx.beginPath();
    ctx.moveTo(toRX(r1), pT);
    ctx.lineTo(toRX(r1), pB);
    ctx.stroke();
    ctx.strokeStyle = pal.violet;
    ctx.beginPath();
    ctx.moveTo(toRX(r2), pT);
    ctx.lineTo(toRX(r2), pB);
    ctx.stroke();
    ctx.restore();

    // Resonance curve
    const cfNoDamp = isNoDamping();
    if (cfNoDamp) {
      // Faint normal damped reference curve for visual contrast
      ctx.save();
      ctx.setLineDash([4, 4]);
      ctx.strokeStyle = pal.ink3;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      for (let i = 0; i <= 120; i += 1) {
        const r = rMin + (i / 120) * (rMax - rMin);
        const px = toRX(r);
        const py = toRY(coupledResponseAmp(r, zeta));
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
      ctx.restore();
    }
    ctx.strokeStyle = cfNoDamp ? pal.crimson : pal.accent;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    const steps = 180;
    for (let i = 0; i <= steps; i += 1) {
      const r = rMin + (i / steps) * (rMax - rMin);
      const a = coupledResponseAmp(r);
      const px = toRX(r);
      const py = toRY(a);
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();

    if (cfNoDamp) {
      ctx.fillStyle = pal.crimson;
      ctx.font = '700 10px system-ui, sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText('⚠ ζ=0：共振奇点发散 (|H|→∞)', pR - 2, pT + 22);
    }

    // Current drive frequency marker
    const curAmp = coupledResponseAmp(driveRatio);
    const curX = toRX(driveRatio);
    const curY = toRY(curAmp);
    ctx.strokeStyle = pal.crimson;
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(curX, pB);
    ctx.lineTo(curX, curY);
    ctx.stroke();
    ctx.fillStyle = pal.crimson;
    ctx.beginPath();
    ctx.arc(curX, curY, 4.5, 0, Math.PI * 2);
    ctx.fill();

    // Labels
    ctx.fillStyle = pal.ink2;
    ctx.font = '600 11px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('受迫幅频共振峰 |H(ω_d)|', splitX + 14, 16);
    ctx.fillStyle = pal.emerald;
    ctx.font = '600 10px ui-monospace, monospace';
    ctx.textAlign = 'center';
    ctx.fillText('ω₁', toRX(r1), pT + 10);
    ctx.fillStyle = pal.violet;
    ctx.fillText('ω₂', toRX(r2), pT + 10);
    ctx.fillStyle = pal.ink3;
    ctx.fillText('1.0', toRX(1.0), pB + 14);
    ctx.fillText('2.0', toRX(2.0), pB + 14);
    ctx.fillText('ω_d / ω₀', (pL + pR) * 0.5, height - 4);
    ctx.textAlign = 'right';
    ctx.fillText('8×', pL - 5, toRY(8) + 3);
    ctx.fillText('4×', pL - 5, toRY(4) + 3);
    ctx.fillText('0', pL - 5, pB + 3);

    const w2Ratio = Math.sqrt(1 + 2 * kappa);
    const beatPeriod = (2 * Math.PI) / Math.max(0.01, w0 * (w2Ratio - 1));
    shell.metricsEl.innerHTML = `
      <span class="af-sb-metric af-sb-metric--emerald">同相模 ω₁<strong>1.00 ω₀</strong></span>
      <span class="af-sb-metric af-sb-metric--accent">反相模 ω₂<strong>${w2Ratio.toFixed(2)} ω₀</strong></span>
      <span class="af-sb-metric af-sb-metric--amber">拍频周期 T_beat<strong>${beatPeriod.toFixed(1)} s</strong></span>
      <span class="af-sb-metric af-sb-metric--crimson">${cfNoDamp ? '无阻尼奇点增益' : '当前受迫增益'}<strong>${cfNoDamp && curAmp > 25 ? '∞ 发散' : `${curAmp.toFixed(2)}×`}</strong></span>
    `;
  }

  let rafId = null;
  let lastTs = 0;
  let alive = true;

  const tick = (ts) => {
    if (!alive) return;
    const dt = lastTs ? clamp((ts - lastTs) / 1000, 0.004, 0.04) : 0.016;
    lastTs = ts;
    if (!paused) stepPhysics(dt);
    draw();
    rafId = requestAnimationFrame(tick);
  };

  const kIn = shell.controlsEl.querySelector('[data-c="kappa"]');
  const zIn = shell.controlsEl.querySelector('[data-c="zeta"]');
  const wIn = shell.controlsEl.querySelector('[data-c="wd"]');
  const pauseBtn = shell.controlsEl.querySelector('[data-c="pause"]');
  const modeBtns = Array.from(shell.controlsEl.querySelectorAll('[data-mode]'));

  kIn.addEventListener('input', () => {
    kappa = Number(kIn.value);
    shell.controlsEl.querySelector('[data-v="kappa"]').textContent = kappa.toFixed(2);
  });
  zIn.addEventListener('input', () => {
    zeta = Number(zIn.value);
    shell.controlsEl.querySelector('[data-v="zeta"]').textContent = zeta.toFixed(2);
  });
  wIn.addEventListener('input', () => {
    driveRatio = Number(wIn.value);
    shell.controlsEl.querySelector('[data-v="wd"]').textContent = driveRatio.toFixed(2);
  });
  modeBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      modeBtns.forEach((b) => b.classList.toggle('is-active', b === btn));
      resetMode(btn.dataset.mode);
    });
  });
  pauseBtn.addEventListener('click', () => {
    paused = !paused;
    pauseBtn.textContent = paused ? '继续' : '暂停';
    pauseBtn.classList.toggle('is-active', paused);
  });

  const unbindCf = hostApi?.onCfChange?.(() => {
    resetMode(mode);
    draw();
  });
  const unbind = bindThemeAndResize(containerEl, draw);
  rafId = requestAnimationFrame(tick);

  return () => {
    alive = false;
    if (rafId !== null) cancelAnimationFrame(rafId);
    unbindCf?.();
    unbind();
  };
}

// ============================================================================
// 2. brachistochrone — 最速降线与最小作用量变分
// ============================================================================
function mountBrachistochrone(containerEl) {
  const shell = createLabShell(containerEl, {
    title: '最速降线与最小作用量变分 · 四轨竞速',
    badge: 'MEC-03 · 欧拉-拉格朗日变分',
    formula:
      'T[y] = \\int_0^X \\sqrt{\\frac{1+(y\')^2}{2gy}}\\,dx \\;\\Rightarrow\\; x(\\theta)=R(\\theta-\\sin\\theta),\\; y(\\theta)=R(1-\\cos\\theta)',
    hint: '「两点之间直线最短」，但重力场中下滑最快并非直线！摆线（最速降线）在起点陡降以迅速积累动能，使时间泛函 T[y] 取得全局极小值，其物理等价于光在连续折射率介质中的费马原理。',
  });

  let spanRatio = 1.65; // X / Y, where Y = 1.0 m
  let gravity = 9.8;
  let raceTime = 0;
  let racing = true;

  // Solve theta_end for cycloid passing through (0,0) and (X, Y)
  // X/Y = (theta - sin(theta)) / (1 - cos(theta))
  function solveCycloidParams(X, Y) {
    const target = X / Y;
    let lo = 0.05;
    let hi = 2 * Math.PI - 0.05;
    for (let i = 0; i < 42; i += 1) {
      const mid = 0.5 * (lo + hi);
      const val = (mid - Math.sin(mid)) / Math.max(1e-9, 1 - Math.cos(mid));
      if (val < target) lo = mid;
      else hi = mid;
    }
    const thetaEnd = 0.5 * (lo + hi);
    const R = Y / Math.max(1e-9, 1 - Math.cos(thetaEnd));
    return { R, thetaEnd };
  }

  // Build trajectory lookup table { pts: [{x, y, t}], totalT } for any curve
  function buildTrack(name, colorKey, sampler, g) {
    const N = 220;
    const pts = [];
    let cumT = 0;
    let prev = sampler(0);
    pts.push({ x: prev.x, y: prev.y, t: 0 });
    for (let i = 1; i <= N; i += 1) {
      const u = i / N;
      const cur = sampler(u);
      const ds = Math.hypot(cur.x - prev.x, cur.y - prev.y);
      const y1 = Math.max(0, prev.y);
      const y2 = Math.max(0, cur.y);
      // Exact integral for constant slope over small segment: int ds / sqrt(2 g y) = 2 ds / (sqrt(2 g y1) + sqrt(2 g y2))
      const v1 = Math.sqrt(2 * g * y1);
      const v2 = Math.sqrt(2 * g * y2);
      const denom = Math.max(1e-4, v1 + v2);
      const dt = (2 * ds) / denom;
      cumT += dt;
      pts.push({ x: cur.x, y: cur.y, t: cumT });
      prev = cur;
    }
    return { name, colorKey, pts, totalT: cumT };
  }

  let tracks = [];

  function rebuildTracks() {
    const Y = 1.0;
    const X = spanRatio * Y;
    const { R, thetaEnd } = solveCycloidParams(X, Y);

    // 1. Straight line
    const lineTrack = buildTrack(
      '直线',
      'ink2',
      (u) => ({ x: u * X, y: u * Y }),
      gravity
    );

    // 2. Parabola y = Y * (1 - (1 - x/X)^2)  (steep start, horizontal end)
    const paraTrack = buildTrack(
      '抛物线',
      'amber',
      (u) => ({ x: u * X, y: Y * (1 - (1 - u) * (1 - u)) }),
      gravity
    );

    // 3. Circular arc passing through (0,0) and (X,Y) with vertical tangent at (0,0) or center at (X, 0) adjusted:
    // Circle passing through (0,0) & (X,Y) with center (xc, yc) where yc = 0 => xc = (X^2+Y^2)/(2X), r = xc
    const xc = (X * X + Y * Y) / (2 * X);
    const phiEnd = Math.atan2(Y, xc - X);
    const circTrack = buildTrack(
      '圆弧',
      'violet',
      (u) => {
        const ang = Math.PI - u * (Math.PI - phiEnd);
        // Wait: at u=0, x=0, y=0 => (0 - xc)^2 + (0 - 0)^2 = xc^2, angle = PI
        // at u=1, x=X, y=Y => x - xc = X - xc, y = Y => atan2(Y, X - xc)
        const endAng = Math.atan2(Y, X - xc);
        const a = Math.PI - u * (Math.PI - endAng);
        return { x: xc + xc * Math.cos(a), y: xc * Math.sin(a) };
      },
      gravity
    );

    // 4. Cycloid (Brachistochrone)
    const cycTrack = buildTrack(
      '摆线(最速)',
      'accent',
      (u) => {
        const th = u * thetaEnd;
        return { x: R * (th - Math.sin(th)), y: R * (1 - Math.cos(th)) };
      },
      gravity
    );

    tracks = [lineTrack, paraTrack, circTrack, cycTrack];
    raceTime = 0;
    racing = true;
  }

  function posAtTime(track, t) {
    const pts = track.pts;
    if (t <= 0) return pts[0];
    if (t >= track.totalT) return pts[pts.length - 1];
    let lo = 0;
    let hi = pts.length - 1;
    while (lo + 1 < hi) {
      const mid = (lo + hi) >> 1;
      if (pts[mid].t <= t) lo = mid;
      else hi = mid;
    }
    const a = pts[lo];
    const b = pts[hi];
    const frac = (t - a.t) / Math.max(1e-6, b.t - a.t);
    return { x: a.x + (b.x - a.x) * frac, y: a.y + (b.y - a.y) * frac };
  }

  shell.controlsEl.innerHTML = `
    <div class="af-sb-ctrl">
      <label>水平跨度比 X/Y</label>
      <input type="range" min="1.05" max="2.60" step="0.05" value="${spanRatio}" data-c="span">
      <span class="af-sb-val" data-v="span">${spanRatio.toFixed(2)}</span>
    </div>
    <div class="af-sb-ctrl">
      <label>重力加速度 g (m/s²)</label>
      <input type="range" min="1.6" max="20.0" step="0.2" value="${gravity}" data-c="grav">
      <span class="af-sb-val" data-v="grav">${gravity.toFixed(1)}</span>
    </div>
    <button type="button" class="af-sb-btn is-active" data-c="replay">重新发令竞速</button>
  `;

  function draw() {
    const { ctx, width, height } = setupCanvasContext(shell.canvas);
    const pal = readThemePalette();
    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = pal.bg;
    ctx.fillRect(0, 0, width, height);

    const Y = 1.0;
    const X = spanRatio * Y;
    // Find max Y across all tracks (cycloid can dip below Y when X/Y > pi/2)
    let maxY = Y;
    for (const tr of tracks) {
      for (const p of tr.pts) if (p.y > maxY) maxY = p.y;
    }

    const padL = 36;
    const padR = 165;
    const padT = 30;
    const padB = 28;
    const plotW = Math.max(120, width - padL - padR);
    const plotH = Math.max(100, height - padT - padB);
    const scale = Math.min(plotW / X, plotH / (maxY * 1.08));
    const toX = (x) => padL + x * scale;
    const toY = (y) => padT + y * scale;

    // Grid
    ctx.strokeStyle = pal.grid;
    ctx.lineWidth = 1;
    for (let gx = 0; gx <= X + 0.01; gx += 0.5) {
      const px = toX(gx);
      ctx.beginPath();
      ctx.moveTo(px, padT);
      ctx.lineTo(px, padT + maxY * 1.08 * scale);
      ctx.stroke();
    }
    for (let gy = 0; gy <= maxY + 0.01; gy += 0.5) {
      const py = toY(gy);
      ctx.beginPath();
      ctx.moveTo(padL, py);
      ctx.lineTo(toX(X), py);
      ctx.stroke();
    }

    // Start & End markers
    ctx.fillStyle = pal.ink3;
    ctx.font = '600 10.5px ui-monospace, monospace';
    ctx.textAlign = 'left';
    ctx.fillText('A (0, 0)', toX(0) - 4, toY(0) - 10);
    ctx.fillText(`B (${X.toFixed(2)}, 1.00)`, toX(X) - 24, toY(Y) - 10);

    const colorMap = {
      ink2: pal.ink2,
      amber: pal.amber,
      violet: pal.violet,
      accent: pal.accent,
    };

    // Draw tracks & beads
    for (const tr of tracks) {
      const col = colorMap[tr.colorKey] || pal.accent;
      ctx.strokeStyle = col;
      ctx.lineWidth = tr.colorKey === 'accent' ? 2.8 : 1.7;
      ctx.beginPath();
      tr.pts.forEach((p, idx) => {
        const px = toX(p.x);
        const py = toY(p.y);
        if (idx === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      });
      ctx.stroke();

      const pos = posAtTime(tr, raceTime);
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(toX(pos.x), toY(pos.y), tr.colorKey === 'accent' ? 6.2 : 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = pal.bg;
      ctx.lineWidth = 1.6;
      ctx.stroke();
    }

    // Endpoint dot
    ctx.fillStyle = pal.emerald;
    ctx.beginPath();
    ctx.arc(toX(X), toY(Y), 4.5, 0, Math.PI * 2);
    ctx.fill();

    // Right leaderboard bar chart of T[y]
    const barL = width - padR + 18;
    const barW = Math.max(90, padR - 30);
    ctx.fillStyle = pal.ink;
    ctx.font = '700 11px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`作用量时间泛函 T[y]`, barL, 28);
    ctx.fillStyle = pal.ink3;
    ctx.font = '600 10.5px ui-monospace, monospace';
    ctx.fillText(`竞速计时 t = ${raceTime.toFixed(3)} s`, barL, 45);

    const maxT = Math.max(...tracks.map((tr) => tr.totalT), 0.1);
    const sorted = [...tracks].sort((a, b) => a.totalT - b.totalT);
    sorted.forEach((tr, idx) => {
      const y0 = 64 + idx * 46;
      const col = colorMap[tr.colorKey] || pal.accent;
      const arrived = raceTime >= tr.totalT;
      ctx.fillStyle = pal.ink2;
      ctx.font = '600 11px system-ui, sans-serif';
      ctx.fillText(`${idx + 1}. ${tr.name}${arrived ? ' ✓' : ''}`, barL, y0);
      ctx.fillStyle = col;
      ctx.font = '700 11px ui-monospace, monospace';
      ctx.textAlign = 'right';
      ctx.fillText(`${tr.totalT.toFixed(3)}s`, barL + barW, y0);
      ctx.textAlign = 'left';

      // Track bar bg
      ctx.fillStyle = pal.bgSubtle;
      ctx.fillRect(barL, y0 + 6, barW, 10);
      ctx.fillStyle = col;
      ctx.fillRect(barL, y0 + 6, (tr.totalT / maxT) * barW, 10);
    });

    const cycT = tracks[3].totalT;
    const lineT = tracks[0].totalT;
    const gainPct = ((lineT - cycT) / lineT) * 100;

    shell.metricsEl.innerHTML = `
      <span class="af-sb-metric af-sb-metric--accent">摆线耗时<strong>${cycT.toFixed(3)} s</strong></span>
      <span class="af-sb-metric">直线耗时<strong>${lineT.toFixed(3)} s</strong></span>
      <span class="af-sb-metric af-sb-metric--emerald">摆线领先直线<strong>${gainPct.toFixed(1)}%</strong></span>
      <span class="af-sb-metric af-sb-metric--amber">圆弧 / 抛物线<strong>${tracks[2].totalT.toFixed(3)}s / ${tracks[1].totalT.toFixed(3)}s</strong></span>
    `;
  }

  rebuildTracks();

  let rafId = null;
  let lastTs = 0;
  let alive = true;
  let holdAfterFinish = 0;

  const tick = (ts) => {
    if (!alive) return;
    const dt = lastTs ? clamp((ts - lastTs) / 1000, 0.004, 0.04) : 0.016;
    lastTs = ts;
    const slowest = Math.max(...tracks.map((tr) => tr.totalT));
    if (racing) {
      raceTime += dt * 0.65; // gentle slow-mo so race is easy to follow
      if (raceTime >= slowest) {
        raceTime = slowest;
        holdAfterFinish += dt;
        if (holdAfterFinish > 1.8) {
          holdAfterFinish = 0;
          raceTime = 0;
        }
      }
    }
    draw();
    rafId = requestAnimationFrame(tick);
  };

  const sIn = shell.controlsEl.querySelector('[data-c="span"]');
  const gIn = shell.controlsEl.querySelector('[data-c="grav"]');
  const repBtn = shell.controlsEl.querySelector('[data-c="replay"]');
  sIn.addEventListener('input', () => {
    spanRatio = Number(sIn.value);
    shell.controlsEl.querySelector('[data-v="span"]').textContent = spanRatio.toFixed(2);
    rebuildTracks();
  });
  gIn.addEventListener('input', () => {
    gravity = Number(gIn.value);
    shell.controlsEl.querySelector('[data-v="grav"]').textContent = gravity.toFixed(1);
    rebuildTracks();
  });
  repBtn.addEventListener('click', () => {
    raceTime = 0;
    holdAfterFinish = 0;
    racing = true;
  });

  const unbind = bindThemeAndResize(containerEl, draw);
  rafId = requestAnimationFrame(tick);

  return () => {
    alive = false;
    if (rafId !== null) cancelAnimationFrame(rafId);
    unbind();
  };
}

// ============================================================================
// 3. orbital_threebody — 拉格朗日点有效势能面与霍曼轨道转移
// ============================================================================
function mountOrbitalThreebody(containerEl) {
  const shell = createLabShell(containerEl, {
    title: '拉格朗日点有效势能面与霍曼轨道转移',
    badge: 'MEC-04 · 限制性三体 / 航天变轨',
    formula:
      'U_{\\text{eff}}(x,y)=-\\frac{1-\\mu}{r_1}-\\frac{\\mu}{r_2}-\\frac{1}{2}(x^2+y^2),\\quad \\Delta v_1=\\sqrt{\\frac{GM}{r_1}}\\left(\\sqrt{\\frac{2r_2}{r_1+r_2}}-1\\right)',
    hint: '左侧：共转系有效势能面精确标出 L1–L5 五个平动点（JWST 驻留于日地 L2 鞍点，特洛伊小行星群聚集在 L4/L5）；右侧：霍曼双脉冲椭圆变轨以最小燃料增量 Δv 完成内外轨跃迁。',
  });

  let mu = 0.09; // mass ratio m2/(m1+m2)
  let orbitRatio = 3.2; // r2 / r1
  let paused = false;
  let phase = 0; // 0..1 inner, 1..2 transfer, 2..3 outer

  // Solve collinear Lagrange points via Newton-Raphson on dU/dx = 0
  function solveCollinearL(m) {
    const f = (x) => {
      const d1 = x + m;
      const d2 = x - (1 - m);
      return x - ((1 - m) * Math.sign(d1)) / (d1 * d1) - (m * Math.sign(d2)) / (d2 * d2);
    };
    const bisect = (lo, hi) => {
      let a = lo;
      let b = hi;
      const fa = f(a);
      for (let i = 0; i < 40; i += 1) {
        const mid = 0.5 * (a + b);
        if (f(mid) * fa > 0) a = mid;
        else b = mid;
      }
      return 0.5 * (a + b);
    };
    const l1 = bisect(-m + 0.03, 1 - m - 0.03);
    const l2 = bisect(1 - m + 0.03, 2.2);
    const l3 = bisect(-2.2, -m - 0.03);
    return {
      L1: { x: l1, y: 0 },
      L2: { x: l2, y: 0 },
      L3: { x: l3, y: 0 },
      L4: { x: 0.5 - m, y: Math.sqrt(3) / 2 },
      L5: { x: 0.5 - m, y: -Math.sqrt(3) / 2 },
    };
  }

  // Offscreen contour buffer for left panel
  const potCanvas = typeof document !== 'undefined' ? document.createElement('canvas') : null;
  let cachedMu = -1;
  let cachedDark = null;

  function renderPotentialBuffer(isDark) {
    if (!potCanvas) return;
    if (cachedMu === mu && cachedDark === isDark) return;
    cachedMu = mu;
    cachedDark = isDark;
    const W = 136;
    const H = 136;
    potCanvas.width = W;
    potCanvas.height = H;
    const pctx = potCanvas.getContext('2d');
    const img = pctx.createImageData(W, H);
    const data = img.data;

    for (let j = 0; j < H; j += 1) {
      const y = 1.65 - (j / (H - 1)) * 3.3;
      for (let i = 0; i < W; i += 1) {
        const x = -1.65 + (i / (W - 1)) * 3.3;
        const r1 = Math.hypot(x + mu, y) + 0.06;
        const r2 = Math.hypot(x - (1 - mu), y) + 0.06;
        const omega = 0.5 * (x * x + y * y) + (1 - mu) / r1 + mu / r2;
        const val = clamp((omega - 1.45) / 1.45, 0, 1);
        // Quantized contour highlight
        const band = Math.abs(((omega * 4.5) % 1) - 0.5) < 0.055;
        const idx = (j * W + i) * 4;
        if (isDark) {
          const r = band ? 56 : Math.round(17 + val * 28);
          const g = band ? 189 : Math.round(22 + val * 62);
          const b = band ? 248 : Math.round(35 + val * 95);
          data[idx] = r;
          data[idx + 1] = g;
          data[idx + 2] = b;
          data[idx + 3] = band ? 115 : 230;
        } else {
          const r = band ? 14 : Math.round(248 - val * 42);
          const g = band ? 116 : Math.round(247 - val * 26);
          const b = band ? 144 : Math.round(242 - val * 6);
          data[idx] = r;
          data[idx + 1] = g;
          data[idx + 2] = b;
          data[idx + 3] = band ? 110 : 235;
        }
      }
    }
    pctx.putImageData(img, 0, 0);
  }

  shell.controlsEl.innerHTML = `
    <div class="af-sb-ctrl">
      <label>质量比 μ = m₂/(m₁+m₂)</label>
      <input type="range" min="0.01" max="0.25" step="0.01" value="${mu}" data-c="mu">
      <span class="af-sb-val" data-v="mu">${mu.toFixed(2)}</span>
    </div>
    <div class="af-sb-ctrl">
      <label>目标轨比 r₂/r₁</label>
      <input type="range" min="1.5" max="6.2" step="0.1" value="${orbitRatio}" data-c="ratio">
      <span class="af-sb-val" data-v="ratio">${orbitRatio.toFixed(1)}×</span>
    </div>
    <button type="button" class="af-sb-btn" data-c="pause">暂停变轨</button>
  `;

  function draw() {
    const { ctx, width, height } = setupCanvasContext(shell.canvas);
    const pal = readThemePalette();
    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = pal.bg;
    ctx.fillRect(0, 0, width, height);

    const splitX = Math.round(width * 0.5);

    // ---- LEFT PANEL: CR3BP Effective Potential & L1-L5 ----
    renderPotentialBuffer(pal.isDark);
    const lSize = Math.min(splitX - 24, height - 38);
    const lX0 = Math.round((splitX - lSize) * 0.5);
    const lY0 = Math.round((height - lSize) * 0.5) + 8;

    if (potCanvas) {
      ctx.save();
      ctx.beginPath();
      ctx.roundRect ? ctx.roundRect(lX0, lY0, lSize, lSize, 8) : ctx.rect(lX0, lY0, lSize, lSize);
      ctx.clip();
      ctx.drawImage(potCanvas, lX0, lY0, lSize, lSize);
      ctx.restore();
    }

    const toLX = (x) => lX0 + ((x + 1.65) / 3.3) * lSize;
    const toLY = (y) => lY0 + ((1.65 - y) / 3.3) * lSize;

    // Unit orbit circle of secondary body
    ctx.strokeStyle = pal.axis;
    ctx.setLineDash([3, 3]);
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(toLX(0), toLY(0), ((1 - mu) / 3.3) * lSize, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    // Primary & Secondary bodies
    ctx.fillStyle = pal.amber;
    ctx.beginPath();
    ctx.arc(toLX(-mu), toLY(0), 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = pal.accent;
    ctx.beginPath();
    ctx.arc(toLX(1 - mu), toLY(0), 5.5, 0, Math.PI * 2);
    ctx.fill();

    // L1..L5 markers
    const L = solveCollinearL(mu);
    ctx.font = '700 10px ui-monospace, monospace';
    Object.entries(L).forEach(([name, pt]) => {
      const px = toLX(pt.x);
      const py = toLY(pt.y);
      ctx.fillStyle = name === 'L4' || name === 'L5' ? pal.emerald : pal.crimson;
      ctx.beginPath();
      ctx.arc(px, py, 3.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = pal.ink;
      ctx.textAlign = 'center';
      ctx.fillText(name, px, py - 6);
    });

    ctx.fillStyle = pal.ink2;
    ctx.font = '600 11px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('有效势能面与 L1–L5 拉格朗日点', 12, 16);

    // Divider
    ctx.strokeStyle = pal.grid;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(splitX, 10);
    ctx.lineTo(splitX, height - 10);
    ctx.stroke();

    // ---- RIGHT PANEL: Hohmann Transfer Orbit ----
    const cx = splitX + (width - splitX) * 0.5;
    const cy = height * 0.54;
    const maxR = Math.min((width - splitX) * 0.43, height * 0.39);
    const r2Px = maxR;
    const r1Px = maxR / orbitRatio;

    // Inner & outer circular orbits
    ctx.strokeStyle = pal.accent;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(cx, cy, r1Px, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = pal.emerald;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(cx, cy, r2Px, 0, Math.PI * 2);
    ctx.stroke();

    // Transfer ellipse: periapsis at (cx + r1Px, cy), apoapsis at (cx - r2Px, cy)
    const aPx = 0.5 * (r1Px + r2Px);
    const cPx = 0.5 * (r2Px - r1Px);
    const bPx = Math.sqrt(Math.max(1, aPx * aPx - cPx * cPx));
    ctx.save();
    ctx.strokeStyle = pal.amber;
    ctx.lineWidth = 2;
    ctx.setLineDash([5, 4]);
    ctx.beginPath();
    ctx.ellipse(cx - cPx, cy, aPx, bPx, 0, Math.PI, 2 * Math.PI);
    ctx.stroke();
    ctx.restore();

    // Central planet/star
    ctx.fillStyle = pal.amber;
    ctx.beginPath();
    ctx.arc(cx, cy, 8, 0, Math.PI * 2);
    ctx.fill();

    // Burn markers
    const burn1X = cx + r1Px;
    const burn1Y = cy;
    const burn2X = cx - r2Px;
    const burn2Y = cy;
    ctx.fillStyle = pal.crimson;
    ctx.beginPath();
    ctx.arc(burn1X, burn1Y, 3.5, 0, Math.PI * 2);
    ctx.arc(burn2X, burn2Y, 3.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.font = '700 10px ui-monospace, monospace';
    ctx.textAlign = 'left';
    ctx.fillText('Δv₁', burn1X + 5, burn1Y + 12);
    ctx.textAlign = 'right';
    ctx.fillText('Δv₂', burn2X - 5, burn2Y + 12);

    // Satellite position along 3-stage loop (0..1 inner, 1..2 transfer, 2..3 outer)
    let sx = burn1X;
    let sy = burn1Y;
    let stageLabel = '内圆轨待命';
    const pMod = phase % 3;
    if (pMod < 1) {
      const ang = -Math.PI * 2 * (1 - pMod); // approach periapsis at angle 0
      sx = cx + r1Px * Math.cos(ang);
      sy = cy + r1Px * Math.sin(ang);
      stageLabel = '内圆轨运行';
    } else if (pMod < 2) {
      // Solve Kepler equation M = E - e sin(E) for M in [0, PI]
      const M = (pMod - 1) * Math.PI;
      const e = (orbitRatio - 1) / (orbitRatio + 1);
      let E = M;
      for (let k = 0; k < 6; k += 1) {
        E -= (E - e * Math.sin(E) - M) / (1 - e * Math.cos(E));
      }
      sx = cx - cPx + aPx * Math.cos(E);
      sy = cy - bPx * Math.sin(E);
      stageLabel = '霍曼转移椭圆';
    } else {
      const ang = Math.PI - (pMod - 2) * Math.PI * 2;
      sx = cx + r2Px * Math.cos(ang);
      sy = cy + r2Px * Math.sin(ang);
      stageLabel = '外圆轨入轨';
    }

    ctx.fillStyle = pal.crimson;
    ctx.beginPath();
    ctx.arc(sx, sy, 5.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = pal.bg;
    ctx.lineWidth = 1.6;
    ctx.stroke();

    ctx.fillStyle = pal.ink2;
    ctx.font = '600 11px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`霍曼变轨动画 · ${stageLabel}`, splitX + 14, 16);

    // Exact dimensionless Hohmann delta-v (in units of LEO v1 = 7.78 km/s)
    const v1 = 7.78;
    const dv1 = v1 * (Math.sqrt((2 * orbitRatio) / (1 + orbitRatio)) - 1);
    const dv2 = v1 * Math.sqrt(1 / orbitRatio) * (1 - Math.sqrt(2 / (1 + orbitRatio)));
    const dvTot = dv1 + dv2;
    const tTrans = 0.5 * Math.pow(0.5 * (1 + orbitRatio), 1.5); // in units of inner orbit period T1

    shell.metricsEl.innerHTML = `
      <span class="af-sb-metric af-sb-metric--crimson">首次脉冲 Δv₁<strong>${dv1.toFixed(2)} km/s</strong></span>
      <span class="af-sb-metric af-sb-metric--emerald">圆化脉冲 Δv₂<strong>${dv2.toFixed(2)} km/s</strong></span>
      <span class="af-sb-metric af-sb-metric--accent">总燃料 Δv<strong>${dvTot.toFixed(2)} km/s</strong></span>
      <span class="af-sb-metric af-sb-metric--amber">转移半周期<strong>${tTrans.toFixed(2)} T₁</strong></span>
    `;
  }

  let rafId = null;
  let lastTs = 0;
  let alive = true;

  const tick = (ts) => {
    if (!alive) return;
    const dt = lastTs ? clamp((ts - lastTs) / 1000, 0.004, 0.04) : 0.016;
    lastTs = ts;
    if (!paused) phase = (phase + dt * 0.45) % 3;
    draw();
    rafId = requestAnimationFrame(tick);
  };

  const mIn = shell.controlsEl.querySelector('[data-c="mu"]');
  const rIn = shell.controlsEl.querySelector('[data-c="ratio"]');
  const pBtn = shell.controlsEl.querySelector('[data-c="pause"]');
  mIn.addEventListener('input', () => {
    mu = Number(mIn.value);
    shell.controlsEl.querySelector('[data-v="mu"]').textContent = mu.toFixed(2);
  });
  rIn.addEventListener('input', () => {
    orbitRatio = Number(rIn.value);
    shell.controlsEl.querySelector('[data-v="ratio"]').textContent = `${orbitRatio.toFixed(1)}×`;
  });
  pBtn.addEventListener('click', () => {
    paused = !paused;
    pBtn.textContent = paused ? '继续变轨' : '暂停变轨';
    pBtn.classList.toggle('is-active', paused);
  });

  const unbind = bindThemeAndResize(containerEl, draw);
  rafId = requestAnimationFrame(tick);

  return () => {
    alive = false;
    if (rafId !== null) cancelAnimationFrame(rafId);
    unbind();
  };
}

// ============================================================================
// 4. em_dipole — 静电场线、等势线与保罗偶极离子阱
// ============================================================================
function mountEmDipole(containerEl) {
  const shell = createLabShell(containerEl, {
    title: '静电场线、等势面与保罗离子阱探针',
    badge: 'EM-01 · 库仑高斯 / 静电场',
    formula:
      '\\mathbf{E}(\\mathbf{r})=\\sum_i \\frac{q_i(\\mathbf{r}-\\mathbf{r}_i)}{4\\pi\\varepsilon_0|\\mathbf{r}-\\mathbf{r}_i|^3},\\quad V_{\\text{Paul}}(x,y,t)=V_0\\frac{x^2-y^2}{r_0^2}\\cos(\\Omega t)',
    hint: '在画布上移动或点击可放置试探电荷探针实时测量电场矢量 E 与电势 V；切换「保罗四极阱」可观察交变鞍面势如何绕过恩肖静稳定理、将单个离子动态囚禁在中心。',
    dragTip: '移动/拖动探测电场',
  });

  let qRatio = -1.0; // q2 / q1 (q1 = +1)
  let sep = 2.2;
  let trapMode = false;
  let paulPhase = 0;
  let probe = { x: 0.25, y: 0.85 };
  let dragging = false;

  shell.controlsEl.innerHTML = `
    <div class="af-sb-ctrl">
      <label>电荷比 q₂/q₁</label>
      <input type="range" min="-2.0" max="2.0" step="0.1" value="${qRatio}" data-c="qratio">
      <span class="af-sb-val" data-v="qratio">${qRatio.toFixed(1)}</span>
    </div>
    <div class="af-sb-ctrl">
      <label>电荷间距 d</label>
      <input type="range" min="1.2" max="3.4" step="0.1" value="${sep}" data-c="sep">
      <span class="af-sb-val" data-v="sep">${sep.toFixed(1)}</span>
    </div>
    <div class="af-sb-presets">
      <button type="button" class="af-sb-btn is-active" data-m="dipole">偶极静电</button>
      <button type="button" class="af-sb-btn" data-m="same">同号排斥</button>
      <button type="button" class="af-sb-btn" data-m="paul">保罗四极阱</button>
    </div>
  `;

  function getCharges() {
    if (trapMode) {
      const s = Math.cos(paulPhase);
      const r = 1.45;
      return [
        { x: -r, y: 0, q: s },
        { x: r, y: 0, q: s },
        { x: 0, y: -r, q: -s },
        { x: 0, y: r, q: -s },
      ];
    }
    return [
      { x: -sep * 0.5, y: 0, q: 1.0 },
      { x: sep * 0.5, y: 0, q: qRatio },
    ];
  }

  function evalField(x, y, charges) {
    let ex = 0;
    let ey = 0;
    let V = 0;
    for (const c of charges) {
      const dx = x - c.x;
      const dy = y - c.y;
      const r2 = dx * dx + dy * dy + 0.03;
      const r = Math.sqrt(r2);
      const r3 = r2 * r;
      ex += (c.q * dx) / r3;
      ey += (c.q * dy) / r3;
      V += c.q / r;
    }
    return { ex, ey, V };
  }

  const bgBuf = typeof document !== 'undefined' ? document.createElement('canvas') : null;

  function draw() {
    const { ctx, width, height } = setupCanvasContext(shell.canvas);
    const pal = readThemePalette();
    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = pal.bg;
    ctx.fillRect(0, 0, width, height);

    const xRange = 3.2;
    const yRange = xRange * (height / width);
    const toX = (x) => width * 0.5 + (x / xRange) * (width * 0.5);
    const toY = (y) => height * 0.5 - (y / yRange) * (height * 0.5);

    const charges = getCharges();

    // Render equipotential bands on lightweight offscreen buffer
    if (bgBuf) {
      const BW = 148;
      const BH = Math.max(74, Math.round(BW * (height / width)));
      if (bgBuf.width !== BW || bgBuf.height !== BH) {
        bgBuf.width = BW;
        bgBuf.height = BH;
      }
      const bctx = bgBuf.getContext('2d');
      const img = bctx.createImageData(BW, BH);
      const d = img.data;
      for (let j = 0; j < BH; j += 1) {
        const y = yRange - (j / (BH - 1)) * 2 * yRange;
        for (let i = 0; i < BW; i += 1) {
          const x = -xRange + (i / (BW - 1)) * 2 * xRange;
          let V = 0;
          for (const c of charges) {
            V += c.q / Math.sqrt((x - c.x) * (x - c.x) + (y - c.y) * (y - c.y) + 0.04);
          }
          const t = Math.tanh(V * 0.55); // -1..1
          const contour = Math.abs((((V * 2.2) % 1) + 1) % 1 - 0.5) < 0.045;
          const idx = (j * BW + i) * 4;
          if (pal.isDark) {
            const pos = Math.max(0, t);
            const neg = Math.max(0, -t);
            d[idx] = Math.round(17 + pos * 95 + (contour ? 26 : 0));
            d[idx + 1] = Math.round(19 + neg * 68 + pos * 20 + (contour ? 26 : 0));
            d[idx + 2] = Math.round(27 + neg * 110 + (contour ? 30 : 0));
            d[idx + 3] = 255;
          } else {
            const pos = Math.max(0, t);
            const neg = Math.max(0, -t);
            d[idx] = Math.round(255 - neg * 34 - (contour ? 18 : 0));
            d[idx + 1] = Math.round(255 - pos * 36 - neg * 12 - (contour ? 16 : 0));
            d[idx + 2] = Math.round(255 - pos * 42 - (contour ? 14 : 0));
            d[idx + 3] = 255;
          }
        }
      }
      bctx.putImageData(img, 0, 0);
      ctx.drawImage(bgBuf, 0, 0, width, height);
    }

    // Trace electric field lines via RK2
    const traceLine = (sx, sy, dir) => {
      let x = sx;
      let y = sy;
      const step = 0.055;
      ctx.beginPath();
      ctx.moveTo(toX(x), toY(y));
      let midPt = null;
      for (let s = 0; s < 140; s += 1) {
        const f1 = evalField(x, y, charges);
        const m1 = Math.hypot(f1.ex, f1.ey);
        if (m1 < 1e-4) break;
        const ux1 = (dir * f1.ex) / m1;
        const uy1 = (dir * f1.ey) / m1;
        const f2 = evalField(x + 0.5 * step * ux1, y + 0.5 * step * uy1, charges);
        const m2 = Math.hypot(f2.ex, f2.ey);
        if (m2 < 1e-4) break;
        const ux2 = (dir * f2.ex) / m2;
        const uy2 = (dir * f2.ey) / m2;
        x += step * ux2;
        y += step * uy2;
        ctx.lineTo(toX(x), toY(y));
        if (s === 28) midPt = { x, y, ux: ux2 * dir, uy: uy2 * dir };
        if (Math.abs(x) > xRange * 1.05 || Math.abs(y) > yRange * 1.05) break;
        let hitCharge = false;
        for (const c of charges) {
          if (Math.hypot(x - c.x, y - c.y) < 0.14) {
            hitCharge = true;
            break;
          }
        }
        if (hitCharge) break;
      }
      ctx.stroke();

      // Tiny direction chevron along line
      if (midPt) {
        const px = toX(midPt.x);
        const py = toY(midPt.y);
        const ang = Math.atan2(-midPt.uy, midPt.ux);
        ctx.save();
        ctx.fillStyle = ctx.strokeStyle;
        ctx.beginPath();
        ctx.moveTo(px + 4.5 * Math.cos(ang), py + 4.5 * Math.sin(ang));
        ctx.lineTo(px - 3.5 * Math.cos(ang - 0.55), py - 3.5 * Math.sin(ang - 0.55));
        ctx.lineTo(px - 3.5 * Math.cos(ang + 0.55), py - 3.5 * Math.sin(ang + 0.55));
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
    };

    ctx.strokeStyle = pal.isDark ? 'rgba(226, 232, 240, 0.55)' : 'rgba(20, 20, 22, 0.45)';
    ctx.lineWidth = 1.2;
    for (const c of charges) {
      if (Math.abs(c.q) < 0.08) continue;
      const numLines = trapMode ? 8 : Math.max(8, Math.round(12 * Math.min(1.6, Math.abs(c.q))));
      const dir = c.q > 0 ? 1 : -1;
      for (let k = 0; k < numLines; k += 1) {
        const ang = (k / numLines) * Math.PI * 2 + 0.12;
        traceLine(c.x + 0.16 * Math.cos(ang), c.y + 0.16 * Math.sin(ang), dir);
      }
    }

    // Draw charges
    for (const c of charges) {
      const px = toX(c.x);
      const py = toY(c.y);
      const isPos = c.q >= 0;
      const rad = 11 + Math.min(5, Math.abs(c.q) * 2.5);
      ctx.fillStyle = Math.abs(c.q) < 0.05 ? pal.ink3 : isPos ? pal.crimson : pal.accent;
      ctx.beginPath();
      ctx.arc(px, py, rad, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = pal.bg;
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '700 11px ui-monospace, monospace';
      ctx.textAlign = 'center';
      ctx.fillText(Math.abs(c.q) < 0.05 ? '0' : isPos ? '+' : '−', px, py + 4);
    }

    // In Paul trap mode, show trapped ion micro-motion near origin
    if (trapMode) {
      const ionX = 0.08 * Math.sin(paulPhase * 0.5) * (1 + 0.35 * Math.cos(paulPhase));
      const ionY = 0.08 * Math.cos(paulPhase * 0.42) * (1 - 0.35 * Math.cos(paulPhase));
      ctx.fillStyle = pal.emerald;
      ctx.beginPath();
      ctx.arc(toX(ionX), toY(ionY), 5.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = pal.bg;
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }

    // Probe vector
    const pf = evalField(probe.x, probe.y, charges);
    const eMag = Math.hypot(pf.ex, pf.ey);
    const ppx = toX(probe.x);
    const ppy = toY(probe.y);
    const arrowLen = clamp(Math.log1p(eMag) * 26, 12, 54);
    const ux = eMag > 1e-5 ? pf.ex / eMag : 0;
    const uy = eMag > 1e-5 ? pf.ey / eMag : 0;
    drawArrow(ctx, ppx, ppy, ppx + ux * arrowLen, ppy - uy * arrowLen, pal.emerald, 8, 2.4);
    ctx.fillStyle = pal.emerald;
    ctx.beginPath();
    ctx.arc(ppx, ppy, 4.5, 0, Math.PI * 2);
    ctx.fill();

    // Label
    ctx.fillStyle = pal.ink;
    ctx.font = '600 11px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(
      trapMode ? '保罗射频四极阱：交变鞍面势动态囚禁中心离子' : '静电场线 (RK2 追踪) 与等势色带（红正/青负）',
      12,
      18
    );

    const netQ = charges.reduce((acc, c) => acc + c.q, 0);
    shell.metricsEl.innerHTML = `
      <span class="af-sb-metric af-sb-metric--emerald">探针场强 |E|<strong>${eMag.toFixed(2)}</strong></span>
      <span class="af-sb-metric af-sb-metric--accent">探针电势 V<strong>${pf.V.toFixed(2)}</strong></span>
      <span class="af-sb-metric af-sb-metric--amber">净电荷 Σq<strong>${netQ.toFixed(1)} q₁</strong></span>
      <span class="af-sb-metric">模式<strong>${trapMode ? '射频保罗四极阱' : qRatio < 0 ? '电偶极场' : '同号斥力场'}</strong></span>
    `;
  }

  function setProbeFromPointer(e) {
    const rect = shell.canvas.getBoundingClientRect();
    const px = e.clientX - rect.left;
    const py = e.clientY - rect.top;
    const xRange = 3.2;
    const yRange = xRange * (rect.height / Math.max(1, rect.width));
    probe.x = clamp(((px / rect.width) * 2 - 1) * xRange, -xRange * 0.92, xRange * 0.92);
    probe.y = clamp((1 - (py / rect.height) * 2) * yRange, -yRange * 0.9, yRange * 0.9);
    if (!trapMode) draw();
  }

  const onDown = (e) => {
    dragging = true;
    setProbeFromPointer(e);
  };
  const onMove = (e) => {
    if (dragging) setProbeFromPointer(e);
  };
  const onUp = () => {
    dragging = false;
  };
  shell.canvas.addEventListener('pointerdown', onDown);
  window.addEventListener('pointermove', onMove);
  window.addEventListener('pointerup', onUp);

  const qIn = shell.controlsEl.querySelector('[data-c="qratio"]');
  const sIn = shell.controlsEl.querySelector('[data-c="sep"]');
  const modeBtns = Array.from(shell.controlsEl.querySelectorAll('[data-m]'));

  qIn.addEventListener('input', () => {
    trapMode = false;
    qRatio = Number(qIn.value);
    shell.controlsEl.querySelector('[data-v="qratio"]').textContent = qRatio.toFixed(1);
    modeBtns.forEach((b) => b.classList.toggle('is-active', b.dataset.m === (qRatio < 0 ? 'dipole' : 'same')));
    draw();
  });
  sIn.addEventListener('input', () => {
    sep = Number(sIn.value);
    shell.controlsEl.querySelector('[data-v="sep"]').textContent = sep.toFixed(1);
    draw();
  });
  modeBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      modeBtns.forEach((b) => b.classList.toggle('is-active', b === btn));
      const m = btn.dataset.m;
      if (m === 'paul') {
        trapMode = true;
      } else {
        trapMode = false;
        qRatio = m === 'dipole' ? -1.0 : 1.0;
        qIn.value = String(qRatio);
        shell.controlsEl.querySelector('[data-v="qratio"]').textContent = qRatio.toFixed(1);
      }
      draw();
    });
  });

  let rafId = null;
  let alive = true;
  let lastTs = 0;

  const tick = (ts) => {
    if (!alive) return;
    const dt = lastTs ? clamp((ts - lastTs) / 1000, 0.004, 0.04) : 0.016;
    lastTs = ts;
    if (trapMode) {
      paulPhase += dt * 2.6;
      draw();
    }
    rafId = requestAnimationFrame(tick);
  };

  draw();
  const unbind = bindThemeAndResize(containerEl, draw);
  rafId = requestAnimationFrame(tick);

  return () => {
    alive = false;
    if (rafId !== null) cancelAnimationFrame(rafId);
    unbind();
    shell.canvas.removeEventListener('pointerdown', onDown);
    window.removeEventListener('pointermove', onMove);
    window.removeEventListener('pointerup', onUp);
  };
}

// ============================================================================
// 5. em_wave — 麦克斯韦横电磁波与相控阵波束成形
// ============================================================================
function mountEmWave(containerEl, hostApi = null) {
  const isNoDisp = () => Boolean(hostApi?.getCfFlags?.()?.no_displacement_current);
  const shell = createLabShell(containerEl, {
    title: '麦克斯韦电磁波干涉与相控阵波束成形',
    badge: 'EM-02 · 5G MIMO / 相控阵雷达',
    formula:
      'AF(\\theta)=\\left|\\frac{\\sin(N\\psi/2)}{N\\sin(\\psi/2)}\\right|,\\quad \\psi = kd(\\sin\\theta - \\sin\\theta_0)',
    hint: '无需机械转动天线：只需在线性阵元间施加等差相位滞后 Δφ = kd sinθ₀，电磁波前即沿 θ₀ 方向相长干涉形成锐利主瓣；阵元数 N 越多波束越窄，而 d/λ > 0.5 将出现空间栅瓣混叠。',
  });

  let numElem = 8;
  let steerDeg = 22;
  let spacingLam = 0.5; // d / lambda
  let phase = 0;
  let paused = false;

  shell.controlsEl.innerHTML = `
    <div class="af-sb-ctrl">
      <label>阵元数 N</label>
      <input type="range" min="2" max="16" step="1" value="${numElem}" data-c="n">
      <span class="af-sb-val" data-v="n">${numElem}</span>
    </div>
    <div class="af-sb-ctrl">
      <label>扫描角 θ₀</label>
      <input type="range" min="-60" max="60" step="2" value="${steerDeg}" data-c="theta">
      <span class="af-sb-val" data-v="theta">${steerDeg}°</span>
    </div>
    <div class="af-sb-ctrl">
      <label>阵元间距 d/λ</label>
      <input type="range" min="0.25" max="1.00" step="0.05" value="${spacingLam}" data-c="d">
      <span class="af-sb-val" data-v="d">${spacingLam.toFixed(2)}</span>
    </div>
    <button type="button" class="af-sb-btn" data-c="pause">暂停波前</button>
  `;

  const waveBuf = typeof document !== 'undefined' ? document.createElement('canvas') : null;

  function arrayFactor(thetaRad, N, dLam, th0Rad) {
    const psi = 2 * Math.PI * dLam * (Math.sin(thetaRad) - Math.sin(th0Rad));
    const den = Math.sin(0.5 * psi);
    if (Math.abs(den) < 1e-6) return 1.0;
    return Math.abs(Math.sin(0.5 * N * psi) / (N * den));
  }

  function draw() {
    const { ctx, width, height } = setupCanvasContext(shell.canvas);
    const pal = readThemePalette();
    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = pal.bg;
    ctx.fillRect(0, 0, width, height);

    const splitX = Math.round(width * 0.6);
    const th0 = (steerDeg * Math.PI) / 180;
    const k = 2 * Math.PI; // lambda = 1
    const dPhi = k * spacingLam * Math.sin(th0);

    // ---- LEFT PANEL: 2D Interference Wavefield ----
    const padL = 14;
    const padT = 24;
    const padB = 14;
    const fieldW = Math.max(120, splitX - padL - 10);
    const fieldH = Math.max(100, height - padT - padB);

    if (waveBuf) {
      const BW = 112;
      const BH = 86;
      if (waveBuf.width !== BW || waveBuf.height !== BH) {
        waveBuf.width = BW;
        waveBuf.height = BH;
      }
      const wctx = waveBuf.getContext('2d');
      const img = wctx.createImageData(BW, BH);
      const data = img.data;

      // Array placed at x = 0.6 wavelengths, centered at y = 0
      const maxX = 11.5;
      const maxY = 5.5;
      const elemYs = [];
      for (let n = 0; n < numElem; n += 1) {
        elemYs.push((n - (numElem - 1) * 0.5) * spacingLam);
      }

      const cfNoDisp = isNoDisp();
      for (let j = 0; j < BH; j += 1) {
        const y = maxY - (j / (BH - 1)) * 2 * maxY;
        for (let i = 0; i < BW; i += 1) {
          const x = (i / (BW - 1)) * maxX;
          let sum = 0;
          for (let n = 0; n < numElem; n += 1) {
            const dx = x - 0.5;
            const dy = y - elemYs[n];
            const r = Math.sqrt(dx * dx + dy * dy + 0.12);
            if (cfNoDisp) {
              // Quasi-static near-field evanescent decay: no propagating wave without displacement current!
              sum += Math.exp(-1.1 * r) * Math.cos(phase + n * dPhi) / (r + 0.35);
            } else {
              sum += Math.cos(k * r - phase - n * dPhi) / Math.sqrt(r);
            }
          }
          const val = clamp((sum / Math.sqrt(numElem)) * 1.15, -1, 1);
          const idx = (j * BW + i) * 4;
          if (pal.isDark) {
            const p = Math.max(0, val);
            const m = Math.max(0, -val);
            data[idx] = Math.round(14 + p * 42 + m * 165);
            data[idx + 1] = Math.round(18 + p * 175 + m * 38);
            data[idx + 2] = Math.round(28 + p * 222 + m * 86);
            data[idx + 3] = 255;
          } else {
            const p = Math.max(0, val);
            const m = Math.max(0, -val);
            data[idx] = Math.round(248 - p * 224 + m * 4);
            data[idx + 1] = Math.round(248 - p * 124 - m * 155);
            data[idx + 2] = Math.round(246 - p * 98 - m * 135);
            data[idx + 3] = 255;
          }
        }
      }
      wctx.putImageData(img, 0, 0);
      ctx.drawImage(waveBuf, padL, padT, fieldW, fieldH);

      // Draw array elements & steering beam ray
      const ax = padL + (0.5 / maxX) * fieldW;
      const ayMid = padT + fieldH * 0.5;
      ctx.save();
      ctx.setLineDash([5, 4]);
      ctx.strokeStyle = pal.amber;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(ax, ayMid);
      ctx.lineTo(ax + fieldW * 0.85 * Math.cos(th0), ayMid - fieldW * 0.85 * Math.sin(th0));
      ctx.stroke();
      ctx.restore();

      for (let n = 0; n < numElem; n += 1) {
        const ey = elemYs[n];
        const py = padT + ((maxY - ey) / (2 * maxY)) * fieldH;
        if (py >= padT + 2 && py <= padT + fieldH - 2) {
          ctx.fillStyle = pal.amber;
          ctx.beginPath();
          ctx.arc(ax, py, 3.2, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    const cfNoDisp = isNoDisp();
    ctx.fillStyle = cfNoDisp ? pal.crimson : pal.ink2;
    ctx.font = '600 11px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(cfNoDisp ? '⚠ 位移电流=0：自由行波熄灭（仅余近场衰减）' : '2D 相控阵电磁波前叠加场', padL, 16);

    // ---- RIGHT PANEL: Polar Radiation Pattern AF(theta) ----
    const pcx = splitX + 26;
    const pcy = height * 0.53;
    const pRad = Math.min(width - splitX - 40, height * 0.42);

    // Polar rings & angle spokes (-90..+90 deg)
    ctx.strokeStyle = pal.grid;
    ctx.lineWidth = 1;
    for (const frac of [0.33, 0.66, 1.0]) {
      ctx.beginPath();
      ctx.arc(pcx, pcy, pRad * frac, -Math.PI * 0.5, Math.PI * 0.5);
      ctx.stroke();
    }
    for (const deg of [-60, -30, 0, 30, 60]) {
      const a = (deg * Math.PI) / 180;
      ctx.beginPath();
      ctx.moveTo(pcx, pcy);
      ctx.lineTo(pcx + pRad * Math.cos(a), pcy - pRad * Math.sin(a));
      ctx.stroke();
    }

    // Radiation pattern fill + stroke
    ctx.beginPath();
    ctx.moveTo(pcx, pcy);
    const steps = 240;
    for (let i = 0; i <= steps; i += 1) {
      const th = -Math.PI * 0.5 + (i / steps) * Math.PI;
      const r = cfNoDisp ? pRad * 0.05 : arrayFactor(th, numElem, spacingLam, th0) * pRad;
      ctx.lineTo(pcx + r * Math.cos(th), pcy - r * Math.sin(th));
    }
    ctx.closePath();
    ctx.fillStyle = cfNoDisp ? pal.crimsonSoft : pal.accentSoft;
    ctx.fill();
    ctx.strokeStyle = cfNoDisp ? pal.crimson : pal.accent;
    ctx.lineWidth = 2;
    ctx.stroke();
    if (cfNoDisp) {
      ctx.fillStyle = pal.crimson;
      ctx.font = '700 10.5px system-ui, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText('远场辐射 = 0', pcx + 14, pcy - 6);
      ctx.fillText('(无波动方程)', pcx + 14, pcy + 9);
    }

    // Target steering angle ray
    ctx.strokeStyle = pal.amber;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(pcx, pcy);
    ctx.lineTo(pcx + pRad * 1.04 * Math.cos(th0), pcy - pRad * 1.04 * Math.sin(th0));
    ctx.stroke();

    ctx.fillStyle = pal.ink2;
    ctx.font = '600 11px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('远场极坐标方向图 AF(θ)', splitX + 12, 16);
    ctx.fillStyle = pal.ink3;
    ctx.font = '10px ui-monospace, monospace';
    ctx.fillText('+90°', pcx - 4, pcy - pRad - 4);
    ctx.fillText('0°', pcx + pRad + 4, pcy + 3);
    ctx.fillText('-90°', pcx - 4, pcy + pRad + 11);

    // Half-power beamwidth approximation (degrees)
    const hpbwDeg = Math.min(180, (50.8 / (numElem * spacingLam * Math.max(0.25, Math.cos(th0)))));
    const hasGrating = spacingLam * (1 + Math.abs(Math.sin(th0))) >= 1.0;

    shell.metricsEl.innerHTML = cfNoDisp
      ? `
        <span class="af-sb-metric af-sb-metric--crimson">位移电流 μ₀ε₀∂E/∂t<strong>已关闭 (= 0)</strong></span>
        <span class="af-sb-metric af-sb-metric--crimson">远场波束辐射<strong>0 (准静态近场)</strong></span>
        <span class="af-sb-metric">电磁相速<strong>无行波解</strong></span>
      `
      : `
        <span class="af-sb-metric af-sb-metric--accent">相邻相移 Δφ<strong>${((dPhi * 180) / Math.PI).toFixed(0)}°</strong></span>
        <span class="af-sb-metric af-sb-metric--emerald">主瓣宽度 HPBW<strong>${hpbwDeg.toFixed(1)}°</strong></span>
        <span class="af-sb-metric af-sb-metric--amber">阵列增益<strong>${(10 * Math.log10(numElem)).toFixed(1)} dBi</strong></span>
        <span class="af-sb-metric ${hasGrating ? 'af-sb-metric--crimson' : ''}">空间栅瓣<strong>${hasGrating ? '已出现混叠' : '无栅瓣'}</strong></span>
      `;
  }

  let rafId = null;
  let lastTs = 0;
  let alive = true;

  const tick = (ts) => {
    if (!alive) return;
    const dt = lastTs ? clamp((ts - lastTs) / 1000, 0.004, 0.04) : 0.016;
    lastTs = ts;
    if (!paused) phase = (phase + dt * 5.2) % (Math.PI * 2);
    draw();
    rafId = requestAnimationFrame(tick);
  };

  const nIn = shell.controlsEl.querySelector('[data-c="n"]');
  const tIn = shell.controlsEl.querySelector('[data-c="theta"]');
  const dIn = shell.controlsEl.querySelector('[data-c="d"]');
  const pBtn = shell.controlsEl.querySelector('[data-c="pause"]');
  nIn.addEventListener('input', () => {
    numElem = Number(nIn.value);
    shell.controlsEl.querySelector('[data-v="n"]').textContent = String(numElem);
  });
  tIn.addEventListener('input', () => {
    steerDeg = Number(tIn.value);
    shell.controlsEl.querySelector('[data-v="theta"]').textContent = `${steerDeg}°`;
  });
  dIn.addEventListener('input', () => {
    spacingLam = Number(dIn.value);
    shell.controlsEl.querySelector('[data-v="d"]').textContent = spacingLam.toFixed(2);
  });
  pBtn.addEventListener('click', () => {
    paused = !paused;
    pBtn.textContent = paused ? '继续波前' : '暂停波前';
    pBtn.classList.toggle('is-active', paused);
  });

  const unbindCf = hostApi?.onCfChange?.(() => draw());
  const unbind = bindThemeAndResize(containerEl, draw);
  rafId = requestAnimationFrame(tick);

  return () => {
    alive = false;
    if (rafId !== null) cancelAnimationFrame(rafId);
    unbindCf?.();
    unbind();
  };
}

// ============================================================================
// 6. interferometry — 迈克尔逊激光干涉仪与 LIGO 亚质子测距
// ============================================================================
function mountInterferometry(containerEl) {
  const shell = createLabShell(containerEl, {
    title: '迈克尔逊激光干涉仪与 LIGO 亚质子测距',
    badge: 'EM-03 · 精密光学干涉 / LIGO',
    formula:
      '\\Delta\\phi = \\frac{4\\pi\\Delta L}{\\lambda},\\quad I(\\Delta L) = I_0\\cos^2\\!\\left(\\frac{2\\pi\\Delta L}{\\lambda}\\right),\\quad h = \\frac{\\Delta L}{L}',
    hint: '动镜 M₂ 每移动半个波长 λ/2，干涉圆环就整体吞吐一个明暗周期！LIGO 用 4 km 干涉臂将引力波应变 h ~ 10⁻²¹ 放大为可测相位差，精度突破质子直径的万分之一。',
  });

  let deltaLam = 0.25; // deltaL / lambda
  let wavelengthNm = 532; // green Nd:YAG 532nm
  let gwActive = false;
  let simT = 0;

  function wavelengthToCss(nm) {
    if (nm < 490) return '#2563EB';
    if (nm < 520) return '#0891B2';
    if (nm < 565) return '#10B981';
    if (nm < 595) return '#D97706';
    return '#DC2626';
  }

  shell.controlsEl.innerHTML = `
    <div class="af-sb-ctrl">
      <label>臂长微移 ΔL/λ</label>
      <input type="range" min="0" max="2.00" step="0.01" value="${deltaLam}" data-c="dl">
      <span class="af-sb-val" data-v="dl">${deltaLam.toFixed(2)}</span>
    </div>
    <div class="af-sb-ctrl">
      <label>激光波长 λ (nm)</label>
      <input type="range" min="450" max="670" step="2" value="${wavelengthNm}" data-c="lam">
      <span class="af-sb-val" data-v="lam">${wavelengthNm}</span>
    </div>
    <button type="button" class="af-sb-btn" data-c="gw">注入引力波应变 h(t)</button>
  `;

  function draw() {
    const { ctx, width, height } = setupCanvasContext(shell.canvas);
    const pal = readThemePalette();
    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = pal.bg;
    ctx.fillRect(0, 0, width, height);

    // Effective optical path shift (add chirped GW strain modulation if active)
    const gwStrain = gwActive
      ? 0.28 * Math.exp(-Math.pow(((simT % 3.4) - 2.1) * 1.4, 2)) * Math.sin(18 * (simT % 3.4) + 2.5 * (simT % 3.4) * (simT % 3.4))
      : 0;
    const effDelta = deltaLam + gwStrain;
    const phaseDiff = 4 * Math.PI * effDelta;
    const intensity = Math.pow(Math.cos(phaseDiff * 0.5), 2);
    const laserColor = wavelengthToCss(wavelengthNm);

    const w1 = Math.round(width * 0.42);
    const w2 = Math.round(width * 0.72);

    // ---- PANEL 1: Michelson Optical Layout ----
    const bsX = w1 * 0.54;
    const bsY = height * 0.54;
    const armLen = Math.min(w1 * 0.36, height * 0.34);
    const m2ShiftPx = clamp((effDelta - 0.5) * 8, -10, 10);

    // Source (left) -> BS
    ctx.strokeStyle = laserColor;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(bsX - armLen * 1.05, bsY);
    ctx.lineTo(bsX, bsY);
    // BS -> M1 (top)
    ctx.moveTo(bsX, bsY);
    ctx.lineTo(bsX, bsY - armLen);
    // BS -> M2 (right, movable)
    ctx.moveTo(bsX, bsY);
    ctx.lineTo(bsX + armLen + m2ShiftPx, bsY);
    ctx.stroke();

    // BS -> Detector (bottom), opacity modulated by interference intensity
    ctx.save();
    ctx.strokeStyle = laserColor;
    ctx.globalAlpha = 0.22 + 0.78 * intensity;
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.moveTo(bsX, bsY);
    ctx.lineTo(bsX, bsY + armLen * 0.92);
    ctx.stroke();
    ctx.restore();

    // Animated wave-crest dots along arms
    const kPx = 0.28;
    for (let i = 0; i < 6; i += 1) {
      const f = ((i / 6 + simT * 0.45) % 1);
      ctx.fillStyle = laserColor;
      ctx.beginPath();
      ctx.arc(bsX - armLen * (1 - f), bsY, 2.2, 0, Math.PI * 2);
      ctx.arc(bsX, bsY - armLen * f, 2.2, 0, Math.PI * 2);
      ctx.arc(bsX + (armLen + m2ShiftPx) * f, bsY, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
    void kPx;

    // Beam splitter (45 deg)
    ctx.strokeStyle = pal.accent;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(bsX - 13, bsY + 13);
    ctx.lineTo(bsX + 13, bsY - 13);
    ctx.stroke();

    // Mirrors M1 & M2
    ctx.strokeStyle = pal.ink;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(bsX - 18, bsY - armLen);
    ctx.lineTo(bsX + 18, bsY - armLen);
    ctx.moveTo(bsX + armLen + m2ShiftPx, bsY - 18);
    ctx.lineTo(bsX + armLen + m2ShiftPx, bsY + 18);
    ctx.stroke();

    // Laser box & Photodiode
    ctx.fillStyle = pal.bgSubtle;
    ctx.strokeStyle = pal.axis;
    ctx.lineWidth = 1.4;
    ctx.fillRect(bsX - armLen * 1.18, bsY - 10, 26, 20);
    ctx.strokeRect(bsX - armLen * 1.18, bsY - 10, 26, 20);
    ctx.fillRect(bsX - 14, bsY + armLen * 0.92, 28, 16);
    ctx.strokeRect(bsX - 14, bsY + armLen * 0.92, 28, 16);

    ctx.fillStyle = pal.ink2;
    ctx.font = '600 10px ui-monospace, monospace';
    ctx.textAlign = 'center';
    ctx.fillText('M₁(定)', bsX, bsY - armLen - 7);
    ctx.fillText('M₂(动)', bsX + armLen + m2ShiftPx, bsY - 23);
    ctx.fillText('PD', bsX, bsY + armLen * 0.92 + 12);
    ctx.textAlign = 'left';
    ctx.font = '600 11px system-ui, sans-serif';
    ctx.fillText('迈克尔逊光路', 12, 16);

    // ---- PANEL 2: Circular Haidinger Interference Fringes ----
    const fcX = (w1 + w2) * 0.5;
    const fcY = height * 0.54;
    const fRad = Math.min((w2 - w1) * 0.44, height * 0.37);

    // Concentric smooth rings
    const rings = 36;
    for (let r = rings; r >= 1; r -= 1) {
      const norm = r / rings;
      const rad = norm * fRad;
      const val = Math.pow(Math.cos(phaseDiff * 0.5 + norm * norm * 5.2 * Math.PI), 2);
      ctx.fillStyle = pal.isDark ? '#090A0F' : '#141416';
      ctx.beginPath();
      ctx.arc(fcX, fcY, rad, 0, Math.PI * 2);
      ctx.fill();

      ctx.save();
      ctx.fillStyle = laserColor;
      ctx.globalAlpha = 0.08 + 0.92 * val;
      ctx.beginPath();
      ctx.arc(fcX, fcY, rad, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.strokeStyle = pal.axis;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(fcX, fcY, fRad, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = pal.ink2;
    ctx.font = '600 11px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('实时干涉圆环条纹', fcX, 16);

    // ---- PANEL 3: Output Intensity Curve I(ΔL) ----
    const pL = w2 + 20;
    const pR = width - 14;
    const pT = 34;
    const pB = height - 30;
    const toIX = (u) => pL + (u / 2.0) * (pR - pL);
    const toIY = (v) => pB - v * (pB - pT);

    ctx.strokeStyle = pal.axis;
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(pL, pT);
    ctx.lineTo(pL, pB);
    ctx.lineTo(pR, pB);
    ctx.stroke();

    ctx.strokeStyle = laserColor;
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let i = 0; i <= 120; i += 1) {
      const u = (i / 120) * 2.0;
      const iv = Math.pow(Math.cos(2 * Math.PI * u), 2);
      const px = toIX(u);
      const py = toIY(iv);
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();

    const curU = ((effDelta % 2) + 2) % 2;
    ctx.fillStyle = pal.crimson;
    ctx.beginPath();
    ctx.arc(toIX(curU), toIY(intensity), 5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = pal.ink2;
    ctx.font = '600 11px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('探测器光强 I/I₀', pL, 16);
    ctx.fillStyle = pal.ink3;
    ctx.font = '10px ui-monospace, monospace';
    ctx.fillText('0', pL, pB + 13);
    ctx.textAlign = 'right';
    ctx.fillText('2λ', pR, pB + 13);

    const deltaNm = effDelta * wavelengthNm;
    const eqStrain = (Math.abs(deltaNm) * 1e-9) / 4000;
    shell.metricsEl.innerHTML = `
      <span class="af-sb-metric af-sb-metric--accent">光程差 2ΔL<strong>${(2 * deltaNm).toFixed(1)} nm</strong></span>
      <span class="af-sb-metric af-sb-metric--emerald">输出光强 I/I₀<strong>${(intensity * 100).toFixed(1)}%</strong></span>
      <span class="af-sb-metric af-sb-metric--amber">相位差 Δφ<strong>${((phaseDiff / Math.PI) % 4).toFixed(2)}π</strong></span>
      <span class="af-sb-metric af-sb-metric--crimson">等效 LIGO 应变<strong>${gwActive ? '1.1×10⁻²¹ (啁啾)' : eqStrain.toExponential(1)}</strong></span>
    `;
  }

  let rafId = null;
  let lastTs = 0;
  let alive = true;

  const tick = (ts) => {
    if (!alive) return;
    const dt = lastTs ? clamp((ts - lastTs) / 1000, 0.004, 0.04) : 0.016;
    lastTs = ts;
    simT += dt;
    draw();
    rafId = requestAnimationFrame(tick);
  };

  const dlIn = shell.controlsEl.querySelector('[data-c="dl"]');
  const lamIn = shell.controlsEl.querySelector('[data-c="lam"]');
  const gwBtn = shell.controlsEl.querySelector('[data-c="gw"]');
  dlIn.addEventListener('input', () => {
    deltaLam = Number(dlIn.value);
    shell.controlsEl.querySelector('[data-v="dl"]').textContent = deltaLam.toFixed(2);
  });
  lamIn.addEventListener('input', () => {
    wavelengthNm = Number(lamIn.value);
    shell.controlsEl.querySelector('[data-v="lam"]').textContent = String(wavelengthNm);
  });
  gwBtn.addEventListener('click', () => {
    gwActive = !gwActive;
    gwBtn.classList.toggle('is-active', gwActive);
    gwBtn.textContent = gwActive ? '关闭引力波脉冲' : '注入引力波应变 h(t)';
  });

  const unbind = bindThemeAndResize(containerEl, draw);
  rafId = requestAnimationFrame(tick);

  return () => {
    alive = false;
    if (rafId !== null) cancelAnimationFrame(rafId);
    unbind();
  };
}

// ============================================================================
// 7. carnot_engine — 卡诺热机 P-V 与 T-S 双视图循环
// ============================================================================
function mountCarnotEngine(containerEl) {
  const shell = createLabShell(containerEl, {
    title: '卡诺热机 P-V 与 T-S 双视图热力学循环',
    badge: 'THM-01 · 热力学第二定律 / 熵',
    formula:
      '\\eta_{\\text{Carnot}} = 1 - \\frac{T_C}{T_H},\\quad W = \\oint P\\,dV = (T_H - T_C)\\Delta S,\\quad \\Delta S = nR\\ln\\frac{V_2}{V_1}',
    hint: '任何工作在两恒温热源间的可逆热机效率均受限于卡诺极限 η = 1 − T_C/T_H。对比左右双图：P-V 图中曲边四边形围成的面积，与 T-S 图中矩形 (T_H − T_C)ΔS 严格相等，均为循环净功 W。',
  });

  let TH = 760; // K
  let TC = 300; // K
  let expRatio = 2.6; // V2 / V1
  let paused = false;
  let cycleU = 0; // 0..4 along 4 strokes
  const gamma = 1.4; // diatomic ideal gas
  const Rgas = 8.314;

  shell.controlsEl.innerHTML = `
    <div class="af-sb-ctrl">
      <label>高温热源 T_H (K)</label>
      <input type="range" min="420" max="1200" step="10" value="${TH}" data-c="th">
      <span class="af-sb-val" data-v="th">${TH}</span>
    </div>
    <div class="af-sb-ctrl">
      <label>低温热源 T_C (K)</label>
      <input type="range" min="150" max="400" step="10" value="${TC}" data-c="tc">
      <span class="af-sb-val" data-v="tc">${TC}</span>
    </div>
    <div class="af-sb-ctrl">
      <label>等温膨胀比 V₂/V₁</label>
      <input type="range" min="1.5" max="4.2" step="0.1" value="${expRatio}" data-c="vr">
      <span class="af-sb-val" data-v="vr">${expRatio.toFixed(1)}</span>
    </div>
    <button type="button" class="af-sb-btn" data-c="pause">暂停循环</button>
  `;

  function computeCarnotStates() {
    const tH = Math.max(TH, TC + 50);
    const tC = TC;
    const V1 = 1.0;
    const V2 = V1 * expRatio;
    const adFactor = Math.pow(tH / tC, 1 / (gamma - 1));
    const V3 = V2 * adFactor;
    const V4 = V1 * adFactor;
    const P1 = (Rgas * tH) / V1;
    const P2 = (Rgas * tH) / V2;
    const P3 = (Rgas * tC) / V3;
    const P4 = (Rgas * tC) / V4;
    const dS = Rgas * Math.log(V2 / V1);
    const QH = tH * dS;
    const QC = tC * dS;
    const W = QH - QC;
    const eta = 1 - tC / tH;
    return { tH, tC, V1, V2, V3, V4, P1, P2, P3, P4, dS, QH, QC, W, eta };
  }

  function samplePoint(st, u) {
    const seg = Math.floor(u) % 4;
    const f = u - Math.floor(u);
    if (seg === 0) {
      // 1 -> 2 Isothermal expansion at TH
      const V = st.V1 * Math.pow(st.V2 / st.V1, f);
      const P = (Rgas * st.tH) / V;
      return { V, P, T: st.tH, S: f * st.dS, stroke: '① 等温吸热膨胀 (T_H)' };
    }
    if (seg === 1) {
      // 2 -> 3 Adiabatic expansion
      const V = st.V2 * Math.pow(st.V3 / st.V2, f);
      const T = st.tH * Math.pow(st.V2 / V, gamma - 1);
      const P = (Rgas * T) / V;
      return { V, P, T, S: st.dS, stroke: '② 绝热膨胀降温 (ΔS=0)' };
    }
    if (seg === 2) {
      // 3 -> 4 Isothermal compression at TC
      const V = st.V3 * Math.pow(st.V4 / st.V3, f);
      const P = (Rgas * st.tC) / V;
      return { V, P, T: st.tC, S: (1 - f) * st.dS, stroke: '③ 等温放热压缩 (T_C)' };
    }
    // 4 -> 1 Adiabatic compression
    const V = st.V4 * Math.pow(st.V1 / st.V4, f);
    const T = st.tC * Math.pow(st.V4 / V, gamma - 1);
    const P = (Rgas * T) / V;
    return { V, P, T, S: 0, stroke: '④ 绝热压缩升温 (ΔS=0)' };
  }

  function draw() {
    const { ctx, width, height } = setupCanvasContext(shell.canvas);
    const pal = readThemePalette();
    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = pal.bg;
    ctx.fillRect(0, 0, width, height);

    const st = computeCarnotStates();
    const cur = samplePoint(st, cycleU);
    const splitX = Math.round(width * 0.54);

    // ---- LEFT PANEL: P-V Diagram ----
    const pvL = 42;
    const pvR = splitX - 18;
    const pvT = 32;
    const pvB = height - 30;
    const vMax = st.V3 * 1.12;
    const pMax = st.P1 * 1.1;
    const toVX = (V) => pvL + (V / vMax) * (pvR - pvL);
    const toPY = (P) => pvB - (P / pMax) * (pvB - pvT);

    // Axes
    ctx.strokeStyle = pal.axis;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(pvL, pvT);
    ctx.lineTo(pvL, pvB);
    ctx.lineTo(pvR, pvB);
    ctx.stroke();

    // Build closed Carnot polygon for work fill
    const poly = [];
    for (let s = 0; s < 4; s += 1) {
      for (let i = 0; i < 28; i += 1) {
        const pt = samplePoint(st, s + i / 28);
        poly.push({ x: toVX(pt.V), y: toPY(pt.P), seg: s });
      }
    }
    ctx.fillStyle = pal.accentSoft;
    ctx.beginPath();
    poly.forEach((p, idx) => (idx === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
    ctx.closePath();
    ctx.fill();

    // Draw 4 colored strokes
    const strokeColors = [pal.crimson, pal.amber, pal.accent, pal.emerald];
    for (let s = 0; s < 4; s += 1) {
      ctx.strokeStyle = strokeColors[s];
      ctx.lineWidth = 2.3;
      ctx.beginPath();
      for (let i = 0; i <= 28; i += 1) {
        const pt = samplePoint(st, s + Math.min(0.9999, i / 28));
        const px = toVX(pt.V);
        const py = toPY(pt.P);
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
    }

    // Vertices 1..4
    const verts = [
      { V: st.V1, P: st.P1, lbl: '1' },
      { V: st.V2, P: st.P2, lbl: '2' },
      { V: st.V3, P: st.P3, lbl: '3' },
      { V: st.V4, P: st.P4, lbl: '4' },
    ];
    ctx.font = '700 10px ui-monospace, monospace';
    verts.forEach((v) => {
      const px = toVX(v.V);
      const py = toPY(v.P);
      ctx.fillStyle = pal.ink;
      ctx.beginPath();
      ctx.arc(px, py, 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.textAlign = 'left';
      ctx.fillText(v.lbl, px + 4, py - 4);
    });

    // Moving state dot
    ctx.fillStyle = pal.crimson;
    ctx.beginPath();
    ctx.arc(toVX(cur.V), toPY(cur.P), 5.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = pal.bg;
    ctx.lineWidth = 1.8;
    ctx.stroke();

    ctx.fillStyle = pal.ink2;
    ctx.font = '600 11px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`P-V 图 · ${cur.stroke}`, 12, 16);
    ctx.fillStyle = pal.ink3;
    ctx.font = '10px ui-monospace, monospace';
    ctx.fillText('P', pvL - 14, pvT + 6);
    ctx.fillText('V', pvR - 6, pvB + 15);

    // ---- RIGHT PANEL: T-S Diagram + Mini Piston ----
    const tsL = splitX + 42;
    const tsR = width - 58;
    const tsT = 34;
    const tsB = height - 30;
    const tMax = 1280;
    const sMax = Math.max(15, st.dS * 1.25);
    const toSX = (S) => tsL + (S / sMax) * (tsR - tsL);
    const toTY = (T) => tsB - (T / tMax) * (tsB - tsT);

    ctx.strokeStyle = pal.axis;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(tsL, tsT);
    ctx.lineTo(tsL, tsB);
    ctx.lineTo(tsR, tsB);
    ctx.stroke();

    const rx1 = toSX(0);
    const rx2 = toSX(st.dS);
    const ryH = toTY(st.tH);
    const ryC = toTY(st.tC);

    // Rejected heat QC rectangle (0..TC)
    ctx.fillStyle = pal.isDark ? 'rgba(56,189,248,0.10)' : 'rgba(14,116,144,0.08)';
    ctx.fillRect(rx1, ryC, rx2 - rx1, tsB - ryC);
    // Net work W rectangle (TC..TH)
    ctx.fillStyle = pal.amberSoft;
    ctx.fillRect(rx1, ryH, rx2 - rx1, ryC - ryH);

    // Rectangle sides
    ctx.lineWidth = 2.2;
    ctx.strokeStyle = pal.crimson;
    ctx.beginPath();
    ctx.moveTo(rx1, ryH);
    ctx.lineTo(rx2, ryH);
    ctx.stroke();
    ctx.strokeStyle = pal.amber;
    ctx.beginPath();
    ctx.moveTo(rx2, ryH);
    ctx.lineTo(rx2, ryC);
    ctx.stroke();
    ctx.strokeStyle = pal.accent;
    ctx.beginPath();
    ctx.moveTo(rx2, ryC);
    ctx.lineTo(rx1, ryC);
    ctx.stroke();
    ctx.strokeStyle = pal.emerald;
    ctx.beginPath();
    ctx.moveTo(rx1, ryC);
    ctx.lineTo(rx1, ryH);
    ctx.stroke();

    // Moving state dot on T-S
    ctx.fillStyle = pal.crimson;
    ctx.beginPath();
    ctx.arc(toSX(cur.S), toTY(cur.T), 5.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = pal.bg;
    ctx.lineWidth = 1.8;
    ctx.stroke();

    // T-S Labels
    ctx.fillStyle = pal.ink2;
    ctx.font = '600 11px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('T-S 熵温图', splitX + 14, 16);
    ctx.fillStyle = pal.ink;
    ctx.font = '700 10px ui-monospace, monospace';
    ctx.textAlign = 'center';
    if (ryC - ryH > 16) ctx.fillText('W_net', (rx1 + rx2) * 0.5, (ryH + ryC) * 0.5 + 3);
    ctx.fillStyle = pal.ink3;
    ctx.textAlign = 'right';
    ctx.fillText(`${st.tH}K`, tsL - 4, ryH + 3);
    ctx.fillText(`${st.tC}K`, tsL - 4, ryC + 3);
    ctx.textAlign = 'center';
    ctx.fillText('S (熵)', (tsL + tsR) * 0.5, pvB + 15);

    // Mini animated piston on far right
    const cylX = width - 42;
    const cylY = 52;
    const cylW = 28;
    const cylH = Math.max(90, height - 102);
    const vFrac = clamp((cur.V - st.V1) / Math.max(0.1, st.V3 - st.V1), 0.08, 0.96);
    const pisY = cylY + cylH * (1 - vFrac * 0.82);

    // Gas color by temperature
    const tFrac = clamp((cur.T - 150) / 1050, 0, 1);
    ctx.fillStyle = `rgba(${Math.round(56 + tFrac * 185)}, ${Math.round(160 - tFrac * 90)}, ${Math.round(230 - tFrac * 180)}, 0.45)`;
    ctx.fillRect(cylX + 2, pisY, cylW - 4, cylY + cylH - pisY - 2);

    ctx.strokeStyle = pal.ink2;
    ctx.lineWidth = 2;
    ctx.strokeRect(cylX, cylY, cylW, cylH);
    ctx.fillStyle = pal.ink;
    ctx.fillRect(cylX + 2, pisY - 5, cylW - 4, 6);
    ctx.fillStyle = pal.ink3;
    ctx.font = '600 9.5px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('气缸', cylX + cylW * 0.5, cylY - 7);

    shell.metricsEl.innerHTML = `
      <span class="af-sb-metric af-sb-metric--accent">卡诺效率 η<strong>${(st.eta * 100).toFixed(1)}%</strong></span>
      <span class="af-sb-metric af-sb-metric--amber">循环净功 W<strong>${(st.W / 1000).toFixed(2)} kJ/mol</strong></span>
      <span class="af-sb-metric af-sb-metric--crimson">高温吸热 Q_H<strong>${(st.QH / 1000).toFixed(2)} kJ</strong></span>
      <span class="af-sb-metric af-sb-metric--emerald">熵变 ΔS<strong>${st.dS.toFixed(2)} J/(mol·K)</strong></span>
    `;
  }

  let rafId = null;
  let lastTs = 0;
  let alive = true;

  const tick = (ts) => {
    if (!alive) return;
    const dt = lastTs ? clamp((ts - lastTs) / 1000, 0.004, 0.04) : 0.016;
    lastTs = ts;
    if (!paused) cycleU = (cycleU + dt * 0.62) % 4;
    draw();
    rafId = requestAnimationFrame(tick);
  };

  const thIn = shell.controlsEl.querySelector('[data-c="th"]');
  const tcIn = shell.controlsEl.querySelector('[data-c="tc"]');
  const vrIn = shell.controlsEl.querySelector('[data-c="vr"]');
  const pBtn = shell.controlsEl.querySelector('[data-c="pause"]');
  thIn.addEventListener('input', () => {
    TH = Number(thIn.value);
    if (TC > TH - 50) {
      TC = TH - 50;
      tcIn.value = String(TC);
      shell.controlsEl.querySelector('[data-v="tc"]').textContent = String(TC);
    }
    shell.controlsEl.querySelector('[data-v="th"]').textContent = String(TH);
  });
  tcIn.addEventListener('input', () => {
    TC = Math.min(Number(tcIn.value), TH - 50);
    tcIn.value = String(TC);
    shell.controlsEl.querySelector('[data-v="tc"]').textContent = String(TC);
  });
  vrIn.addEventListener('input', () => {
    expRatio = Number(vrIn.value);
    shell.controlsEl.querySelector('[data-v="vr"]').textContent = expRatio.toFixed(1);
  });
  pBtn.addEventListener('click', () => {
    paused = !paused;
    pBtn.textContent = paused ? '继续循环' : '暂停循环';
    pBtn.classList.toggle('is-active', paused);
  });

  const unbind = bindThemeAndResize(containerEl, draw);
  rafId = requestAnimationFrame(tick);

  return () => {
    alive = false;
    if (rafId !== null) cancelAnimationFrame(rafId);
    unbind();
  };
}

// ============================================================================
// 8. maxwell_gas — 麦克斯韦-玻尔兹曼分子热运动与速率分布
// ============================================================================
function mountMaxwellGas(containerEl) {
  const shell = createLabShell(containerEl, {
    title: '麦克斯韦-玻尔兹曼分子热运动与速率分布',
    badge: 'THM-02 · 统计物理 / 弹性碰撞',
    formula:
      'f_{2\\text{D}}(v)=\\frac{mv}{k_BT}\\exp\\!\\left(-\\frac{mv^2}{2k_BT}\\right),\\quad v_{\\text{rms}}=\\sqrt{\\frac{2k_BT}{m}}',
    hint: '左侧 64 个气体分子经历真实弹性对撞，初始即使以相同速率发射，经数十次碰撞后也会自发弛豫至右侧的麦克斯韦-玻尔兹曼最大熵分布！升温或减轻分子质量均会拉宽高速长尾。',
  });

  let tempK = 360;
  let molarMass = 14; // g/mol (e.g. H2=2, He=4, N2=28, CO2=44)
  const N = 64;
  const radius = 0.025; // normalized box [0,1]x[0,1]
  const particles = [];
  const BINS = 18;
  const smoothHist = new Float64Array(BINS);

  // Dimensionless scale: target rms speed in box units/s = 0.36 * sqrt((T/300) * (14/m))
  function targetVrmsBox() {
    return 0.36 * Math.sqrt((tempK / 300) * (14 / molarMass));
  }

  // Physical 2D v_rms in m/s: sqrt(2 R T / M)
  function physicalVrms() {
    return Math.sqrt((2 * 8.314 * tempK) / (molarMass * 1e-3));
  }

  function initGas(seed = 2026) {
    const rand = mulberry32(seed);
    particles.length = 0;
    smoothHist.fill(0);
    const v0 = targetVrmsBox();
    const cols = 8;
    const rows = 8;
    for (let i = 0; i < N; i += 1) {
      const cx = ((i % cols) + 0.5) / cols;
      const cy = (Math.floor(i / cols) + 0.5) / rows;
      const ang = rand() * Math.PI * 2;
      // Start near-uniform speed with slight jitter so relaxation to MB distribution is observable
      const spd = v0 * (0.75 + 0.5 * rand());
      particles.push({
        x: clamp(cx + (rand() - 0.5) * 0.04, radius * 1.2, 1 - radius * 1.2),
        y: clamp(cy + (rand() - 0.5) * 0.04, radius * 1.2, 1 - radius * 1.2),
        vx: spd * Math.cos(ang),
        vy: spd * Math.sin(ang),
      });
    }
    rescaleToTargetTemp();
  }

  function rescaleToTargetTemp() {
    let sumV2 = 0;
    for (const p of particles) sumV2 += p.vx * p.vx + p.vy * p.vy;
    const curRms = Math.sqrt(sumV2 / Math.max(1, particles.length));
    const goal = targetVrmsBox();
    if (curRms > 1e-5) {
      const s = goal / curRms;
      for (const p of particles) {
        p.vx *= s;
        p.vy *= s;
      }
    }
  }

  function stepGas(dt) {
    const sub = 2;
    const h = dt / sub;
    const minDist = radius * 2;
    const minDist2 = minDist * minDist;

    for (let s = 0; s < sub; s += 1) {
      for (const p of particles) {
        p.x += p.vx * h;
        p.y += p.vy * h;
        if (p.x < radius) {
          p.x = radius;
          p.vx = Math.abs(p.vx);
        } else if (p.x > 1 - radius) {
          p.x = 1 - radius;
          p.vx = -Math.abs(p.vx);
        }
        if (p.y < radius) {
          p.y = radius;
          p.vy = Math.abs(p.vy);
        } else if (p.y > 1 - radius) {
          p.y = 1 - radius;
          p.vy = -Math.abs(p.vy);
        }
      }
      // Pairwise elastic collisions (equal mass)
      for (let i = 0; i < N; i += 1) {
        const a = particles[i];
        for (let j = i + 1; j < N; j += 1) {
          const b = particles[j];
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const d2 = dx * dx + dy * dy;
          if (d2 > 1e-9 && d2 < minDist2) {
            const d = Math.sqrt(d2);
            const nx = dx / d;
            const ny = dy / d;
            const overlap = 0.5 * (minDist - d);
            a.x -= nx * overlap;
            a.y -= ny * overlap;
            b.x += nx * overlap;
            b.y += ny * overlap;

            const dvx = a.vx - b.vx;
            const dvy = a.vy - b.vy;
            const vn = dvx * nx + dvy * ny;
            if (vn > 0) {
              a.vx -= vn * nx;
              a.vy -= vn * ny;
              b.vx += vn * nx;
              b.vy += vn * ny;
            }
          }
        }
      }
    }

    // Update EMA histogram in physical m/s up to vMaxPhys = 2400 m/s
    const vMaxPhys = 2400;
    const boxToPhys = physicalVrms() / Math.max(1e-5, targetVrmsBox());
    const binW = vMaxPhys / BINS;
    const frameCounts = new Float64Array(BINS);
    for (const p of particles) {
      const vPhys = Math.hypot(p.vx, p.vy) * boxToPhys;
      const bi = Math.floor(vPhys / binW);
      if (bi >= 0 && bi < BINS) frameCounts[bi] += 1 / (N * binW);
    }
    const alpha = 0.08;
    for (let b = 0; b < BINS; b += 1) {
      smoothHist[b] = smoothHist[b] * (1 - alpha) + frameCounts[b] * alpha;
    }
  }

  shell.controlsEl.innerHTML = `
    <div class="af-sb-ctrl">
      <label>温度 T (K)</label>
      <input type="range" min="100" max="900" step="10" value="${tempK}" data-c="temp">
      <span class="af-sb-val" data-v="temp">${tempK}</span>
    </div>
    <div class="af-sb-ctrl">
      <label>摩尔质量 M (g/mol)</label>
      <input type="range" min="4" max="44" step="2" value="${molarMass}" data-c="mass">
      <span class="af-sb-val" data-v="mass">${molarMass}</span>
    </div>
    <button type="button" class="af-sb-btn" data-c="reset">重置单速初始态</button>
  `;

  function draw() {
    const { ctx, width, height } = setupCanvasContext(shell.canvas);
    const pal = readThemePalette();
    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = pal.bg;
    ctx.fillRect(0, 0, width, height);

    const splitX = Math.round(width * 0.44);

    // ---- LEFT PANEL: Elastic Collision Gas Box ----
    const boxSize = Math.min(splitX - 24, height - 42);
    const bx = Math.round((splitX - boxSize) * 0.5);
    const by = Math.round((height - boxSize) * 0.5) + 8;

    ctx.fillStyle = pal.bgSubtle;
    ctx.fillRect(bx, by, boxSize, boxSize);
    ctx.strokeStyle = pal.axis;
    ctx.lineWidth = 1.6;
    ctx.strokeRect(bx, by, boxSize, boxSize);

    const vRef = targetVrmsBox();
    const pRadPx = Math.max(3.2, radius * boxSize);
    for (const p of particles) {
      const spd = Math.hypot(p.vx, p.vy) / Math.max(1e-5, vRef);
      const px = bx + p.x * boxSize;
      const py = by + p.y * boxSize;
      ctx.fillStyle = spd < 0.7 ? pal.accent : spd < 1.3 ? pal.emerald : spd < 1.75 ? pal.amber : pal.crimson;
      ctx.beginPath();
      ctx.arc(px, py, pRadPx, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = pal.ink2;
    ctx.font = '600 11px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('二维弹性碰撞粒子盒 (N=64)', 12, 16);

    // ---- RIGHT PANEL: Speed Distribution Histogram + Analytical Curve ----
    const pL = splitX + 34;
    const pR = width - 16;
    const pT = 32;
    const pB = height - 30;
    const vMaxPhys = 2400;
    const vRms = physicalVrms();
    const vp = vRms / Math.SQRT2;
    const sigma2 = (8.314 * tempK) / (molarMass * 1e-3); // kT/m
    const fPeak = (vp / sigma2) * Math.exp(-0.5);
    const yMax = Math.max(fPeak * 1.25, 0.0012);

    const toHX = (v) => pL + (v / vMaxPhys) * (pR - pL);
    const toHY = (f) => pB - (clamp(f, 0, yMax) / yMax) * (pB - pT);

    // Axes
    ctx.strokeStyle = pal.axis;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(pL, pT);
    ctx.lineTo(pL, pB);
    ctx.lineTo(pR, pB);
    ctx.stroke();

    // Histogram bars
    const binW = vMaxPhys / BINS;
    const barPxW = (pR - pL) / BINS;
    for (let b = 0; b < BINS; b += 1) {
      const px = pL + b * barPxW + 1;
      const py = toHY(smoothHist[b]);
      ctx.fillStyle = pal.accentSoft;
      ctx.fillRect(px, py, Math.max(2, barPxW - 2), pB - py);
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 0.8;
      ctx.strokeRect(px, py, Math.max(2, barPxW - 2), pB - py);
    }

    // Analytical 2D Maxwell-Boltzmann curve
    ctx.strokeStyle = pal.crimson;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    for (let i = 0; i <= 140; i += 1) {
      const v = (i / 140) * vMaxPhys;
      const fv = (v / sigma2) * Math.exp(-(v * v) / (2 * sigma2));
      const px = toHX(v);
      const py = toHY(fv);
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();

    // Markers for v_p and v_rms
    if (vp < vMaxPhys) {
      ctx.save();
      ctx.setLineDash([4, 3]);
      ctx.strokeStyle = pal.emerald;
      ctx.beginPath();
      ctx.moveTo(toHX(vp), pT + 10);
      ctx.lineTo(toHX(vp), pB);
      ctx.stroke();
      ctx.fillStyle = pal.emerald;
      ctx.font = '700 10px ui-monospace, monospace';
      ctx.textAlign = 'center';
      ctx.fillText('v_p', toHX(vp), pT + 7);
      ctx.restore();
    }
    if (vRms < vMaxPhys) {
      ctx.save();
      ctx.setLineDash([4, 3]);
      ctx.strokeStyle = pal.amber;
      ctx.beginPath();
      ctx.moveTo(toHX(vRms), pT + 10);
      ctx.lineTo(toHX(vRms), pB);
      ctx.stroke();
      ctx.fillStyle = pal.amber;
      ctx.font = '700 10px ui-monospace, monospace';
      ctx.textAlign = 'center';
      ctx.fillText('v_rms', toHX(vRms), pT + 20);
      ctx.restore();
    }

    ctx.fillStyle = pal.ink2;
    ctx.font = '600 11px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('实时速率直方图 vs 理论 f(v)', splitX + 12, 16);
    ctx.fillStyle = pal.ink3;
    ctx.font = '10px ui-monospace, monospace';
    ctx.textAlign = 'center';
    for (const tv of [0, 800, 1600, 2400]) {
      ctx.fillText(`${tv}`, toHX(tv), pB + 13);
    }
    ctx.fillText('速率 v (m/s)', (pL + pR) * 0.5, height - 3);

    const avgK = 8.314 * tempK; // 2D average kinetic energy RT per mol
    shell.metricsEl.innerHTML = `
      <span class="af-sb-metric af-sb-metric--emerald">最概然速率 v_p<strong>${Math.round(vp)} m/s</strong></span>
      <span class="af-sb-metric af-sb-metric--amber">方均根速率 v_rms<strong>${Math.round(vRms)} m/s</strong></span>
      <span class="af-sb-metric af-sb-metric--accent">平均动能 ⟨E_k⟩<strong>${(avgK / 1000).toFixed(2)} kJ/mol</strong></span>
      <span class="af-sb-metric">参考气体<strong>${molarMass <= 4 ? 'He' : molarMass <= 16 ? 'CH₄' : molarMass <= 30 ? 'N₂' : 'CO₂'}</strong></span>
    `;
  }

  initGas(2026);

  let rafId = null;
  let lastTs = 0;
  let alive = true;

  const tick = (ts) => {
    if (!alive) return;
    const dt = lastTs ? clamp((ts - lastTs) / 1000, 0.004, 0.035) : 0.016;
    lastTs = ts;
    stepGas(dt);
    draw();
    rafId = requestAnimationFrame(tick);
  };

  const tIn = shell.controlsEl.querySelector('[data-c="temp"]');
  const mIn = shell.controlsEl.querySelector('[data-c="mass"]');
  const rBtn = shell.controlsEl.querySelector('[data-c="reset"]');
  tIn.addEventListener('input', () => {
    tempK = Number(tIn.value);
    shell.controlsEl.querySelector('[data-v="temp"]').textContent = String(tempK);
    rescaleToTargetTemp();
    smoothHist.fill(0);
  });
  mIn.addEventListener('input', () => {
    molarMass = Number(mIn.value);
    shell.controlsEl.querySelector('[data-v="mass"]').textContent = String(molarMass);
    rescaleToTargetTemp();
    smoothHist.fill(0);
  });
  rBtn.addEventListener('click', () => {
    initGas(Math.floor(Math.random() * 100000));
  });

  const unbind = bindThemeAndResize(containerEl, draw);
  rafId = requestAnimationFrame(tick);

  return () => {
    alive = false;
    if (rafId !== null) cancelAnimationFrame(rafId);
    unbind();
  };
}

// ============================================================================
// 9. fluid_bernoulli — 机翼茹科夫斯基流线、环量升力与雷诺数
// ============================================================================
function mountFluidBernoulli(containerEl, hostApi = null) {
  const isViscousBL = () => Boolean(hostApi?.getCfFlags?.()?.viscous_bl_separation);
  const DEFAULT_FORMULA =
    'L = \\rho v_\\infty \\Gamma,\\quad C_L = 2\\pi\\sin(\\alpha+\\beta),\\quad P + \\frac{1}{2}\\rho v^2 = \\text{const},\\quad Re = \\frac{\\rho v_\\infty c}{\\mu}';
  const DEFAULT_HINT =
    '增大攻角 α 或机翼弯度 β 会通过库塔条件增强绕翼环量 Γ：上表面流线压缩加速导致低压吸力区（蓝青色），下表面流速放缓形成高压区（暖橙色），压差积分即为升力！';

  const shell = createLabShell(containerEl, {
    title: '机翼茹科夫斯基势流、环量升力与雷诺数',
    badge: 'AST-01 · 伯努利 / 库塔-茹科夫斯基',
    formula: DEFAULT_FORMULA,
    hint: DEFAULT_HINT,
  });

  let alphaDeg = 6;
  let vInf = 38; // m/s
  let camberDeg = 4;
  let simT = 0;

  // Complex Joukowsky map: cylinder radius a centered at mu = (mx, my), passing through zeta = +c
  const cJ = 0.85;
  function getAirfoilGeom() {
    const beta = (camberDeg * Math.PI) / 180;
    const mx = -0.09;
    const my = Math.sin(beta) * 0.85;
    const a = Math.hypot(cJ - mx, -my);
    return { mx, my, a, beta };
  }

  function joukowsky(zx, zy) {
    const r2 = zx * zx + zy * zy;
    if (r2 < 1e-6) return { x: zx, y: zy };
    const invX = (cJ * cJ * zx) / r2;
    const invY = (-cJ * cJ * zy) / r2;
    return { x: zx + invX, y: zy + invY };
  }

  // Viscous boundary layer & adverse-pressure-gradient separation parameters
  function getViscousState(geom, alphaRad) {
    const rho = 1.225;
    const chord = 1.5;
    const muAir = 1.81e-5;
    const reynolds = (rho * vInf * chord) / muAir;
    const deltaOverL = 5 / Math.sqrt(Math.max(1e3, reynolds)); // Blasius scaling δ/L ~ 5/sqrt(Re)
    const clIdeal = 2 * Math.PI * Math.sin(alphaRad + geom.beta);

    if (!isViscousBL()) {
      return {
        cfVisc: false,
        rho,
        chord,
        reynolds,
        deltaOverL,
        clIdeal,
        clEff: clIdeal,
        cdTotal: 0,
        cdFriction: 0,
        cdPressure: 0,
        liftFactor: 1,
        sepFrac: 1,
        sepX: 1.7,
        stallDrop: 0,
      };
    }

    // Effective adverse pressure gradient driver (high |alpha| + camber + lower Re moves separation forward)
    const alphaEff = Math.abs(alphaDeg) + camberDeg * 0.35;
    const reFactor = clamp(Math.pow(2.5e6 / Math.max(5e5, reynolds), 0.14), 0.85, 1.35);
    const sepAdvance = Math.pow(clamp((alphaEff - 3.5) / 13.5, 0, 1.15), 1.3) * reFactor;
    const sepFrac = clamp(0.94 - 0.76 * sepAdvance, 0.16, 0.94); // 0=LE, 1=TE
    const stallDrop = clamp(Math.pow(clamp((alphaEff - 8.5) / 9.5, 0, 1.3), 1.55), 0, 0.62);
    const liftFactor = clamp((1 - 0.16 * (1 - sepFrac)) * (1 - stallDrop), 0.3, 0.96);
    const clEff = clIdeal * liftFactor;

    // Skin friction drag + wake pressure separation drag (breaking D'Alembert zero-drag paradox!)
    const cdFriction = 2 * (1.328 / Math.sqrt(reynolds)) + 0.011 * Math.pow(3e6 / reynolds, 0.2);
    const cdPressure = 0.018 + 0.44 * Math.pow(1 - sepFrac, 1.7) + 0.68 * stallDrop * stallDrop;
    const cdTotal = cdFriction + cdPressure;
    const sepX = -1.78 + sepFrac * 3.48; // mapped along Joukowsky chord [-1.78, +1.70]

    return {
      cfVisc: true,
      rho,
      chord,
      reynolds,
      deltaOverL,
      clIdeal,
      clEff,
      cdTotal,
      cdFriction,
      cdPressure,
      liftFactor,
      sepFrac,
      sepX,
      stallDrop,
    };
  }

  // Complex velocity in z-plane at zeta = (zx, zy)
  function evalVelocityZ(zx, zy, geom, alphaRad, circScale = 1) {
    const rx = zx - geom.mx;
    const ry = zy - geom.my;
    const r2 = rx * rx + ry * ry;
    if (r2 < geom.a * geom.a * 0.995) return null;
    // w'(zeta) = U (e^{-i alpha} - a^2 e^{i alpha} / (zeta - mu)^2) + i Gamma / (2 pi (zeta - mu))
    const ca = Math.cos(alphaRad);
    const sa = Math.sin(alphaRad);
    const r4 = r2 * r2;
    const sqX = rx * rx - ry * ry;
    const sqY = 2 * rx * ry;
    // a^2 e^{i alpha} / (sqX + i sqY)
    const numX = geom.a * geom.a * ca;
    const numY = geom.a * geom.a * sa;
    const divX = (numX * sqX + numY * sqY) / r4;
    const divY = (numY * sqX - numX * sqY) / r4;

    // Kutta circulation Gamma / (2 pi U) = 2 a sin(alpha + beta) * circScale
    const gammaOver2piU = 2 * geom.a * Math.sin(alphaRad + geom.beta) * circScale;
    // i * gamma / (rx + i ry) = i * gamma * (rx - i ry) / r2 = (gamma * ry + i * gamma * rx) / r2
    const circX = (gammaOver2piU * ry) / r2;
    const circY = (gammaOver2piU * rx) / r2;

    const wpx = ca - divX + circX;
    const wpy = -sa - divY + circY;

    // dz/dzeta = 1 - c^2 / zeta^2
    const z2 = zx * zx + zy * zy;
    const z4 = z2 * z2;
    const zsX = zx * zx - zy * zy;
    const zsY = 2 * zx * zy;
    const dzX = 1 - (cJ * cJ * zsX) / Math.max(1e-6, z4);
    const dzY = (cJ * cJ * zsY) / Math.max(1e-6, z4);
    const dz2 = dzX * dzX + dzY * dzY;
    if (dz2 < 1e-4) return { vx: 1, vy: 0, speed: 1 };

    // dw/dz = w'(zeta) / (dz/dzeta) = vx - i vy
    const dwdzX = (wpx * dzX + wpy * dzY) / dz2;
    const dwdzY = (wpy * dzX - wpx * dzY) / dz2;
    const vx = dwdzX;
    const vy = -dwdzY;
    return { vx, vy, speed: Math.hypot(vx, vy) };
  }

  // Wake-coupled velocity field when viscous boundary-layer separation is enabled
  function evalFlowField(x, y, inv, geom, alphaRad, visc, tPhase = 0) {
    const base = evalVelocityZ(inv.zx, inv.zy, geom, alphaRad, visc.liftFactor);
    if (!base || !visc.cfVisc) return base;

    const wakeSide = alphaDeg >= -2 ? 1 : -1;
    const sepStrength = 1 - visc.sepFrac;
    const wakeHalfH = 0.14 + 0.62 * sepStrength + 0.16 * Math.max(0, x - visc.sepX) * sepStrength;
    const wakeCenterY = wakeSide * (0.14 + 0.22 * sepStrength) + Math.tan(alphaRad * 0.45) * Math.max(0, x - visc.sepX) * 0.55;

    let vx = base.vx;
    let vy = base.vy;

    // 1. Thin viscous boundary layer retardation near airfoil surface (no-slip envelope)
    const surfDist = Math.max(0, inv.r - geom.a);
    const blVisThick = 0.055 + 0.14 * clamp(visc.deltaOverL * 140, 0.2, 1.2) * Math.sqrt(clamp((x + 1.8) / 3.5, 0.05, 1));
    if (surfDist < blVisThick) {
      const uProf = Math.sin((0.5 * Math.PI * surfDist) / blVisThick);
      vx *= 0.28 + 0.72 * uProf;
      vy *= 0.28 + 0.72 * uProf;
    }

    // 2. Separated low-speed recirculating wake region downstream of separation point x > sepX
    if (x > visc.sepX) {
      const dxWake = x - visc.sepX;
      const dyWake = (y - wakeCenterY) / Math.max(0.15, wakeHalfH);
      const inWake = Math.exp(-dyWake * dyWake * 1.45) * (1 - Math.exp(-dxWake * 2.4)) * Math.exp(-Math.max(0, x - 2.3) * 0.55);
      if (inWake > 0.03) {
        const deficit = clamp((0.45 + 0.52 * sepStrength) * inWake, 0, 0.88);
        const eddy = Math.sin(dxWake * 3.8 - tPhase * 4.2) * 0.22 * sepStrength * inWake;
        const eddyY = Math.cos(dxWake * 3.8 - tPhase * 4.2) * 0.24 * sepStrength * inWake;
        vx = vx * (1 - deficit) - 0.18 * sepStrength * inWake * (x < 1.95 ? 1 : 0.2) + eddy * 0.4;
        vy = vy * (1 - deficit * 0.65) + eddyY;
      }
    }

    return { vx, vy, speed: Math.hypot(vx, vy) };
  }

  // Inverse Joukowsky: solve zeta^2 - z zeta + c^2 = 0 (outer root)
  function invJoukowsky(x, y, geom) {
    // Discriminant D = z^2 - 4 c^2
    const dx = x * x - y * y - 4 * cJ * cJ;
    const dy = 2 * x * y;
    const dm = Math.hypot(dx, dy);
    const sr = Math.sqrt(0.5 * (dm + dx));
    const si = (dy >= 0 ? 1 : -1) * Math.sqrt(0.5 * Math.max(0, dm - dx));
    const z1x = 0.5 * (x + sr);
    const z1y = 0.5 * (y + si);
    const z2x = 0.5 * (x - sr);
    const z2y = 0.5 * (y - si);
    const d1 = Math.hypot(z1x - geom.mx, z1y - geom.my);
    const d2 = Math.hypot(z2x - geom.mx, z2y - geom.my);
    return d1 >= d2 ? { zx: z1x, zy: z1y, r: d1 } : { zx: z2x, zy: z2y, r: d2 };
  }

  shell.controlsEl.innerHTML = `
    <div class="af-sb-ctrl">
      <label>攻角 α (°)</label>
      <input type="range" min="-6" max="16" step="1" value="${alphaDeg}" data-c="alpha">
      <span class="af-sb-val" data-v="alpha">${alphaDeg}°</span>
    </div>
    <div class="af-sb-ctrl">
      <label>来流速度 v_∞ (m/s)</label>
      <input type="range" min="10" max="80" step="2" value="${vInf}" data-c="vinf">
      <span class="af-sb-val" data-v="vinf">${vInf}</span>
    </div>
    <div class="af-sb-ctrl">
      <label>翼型弯度 β (°)</label>
      <input type="range" min="0" max="8" step="1" value="${camberDeg}" data-c="camber">
      <span class="af-sb-val" data-v="camber">${camberDeg}°</span>
    </div>
  `;

  const cpBuf = typeof document !== 'undefined' ? document.createElement('canvas') : null;
  let cacheKey = '';

  function draw() {
    const { ctx, width, height } = setupCanvasContext(shell.canvas);
    const pal = readThemePalette();
    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = pal.bg;
    ctx.fillRect(0, 0, width, height);

    const geom = getAirfoilGeom();
    const alphaRad = (alphaDeg * Math.PI) / 180;
    const visc = getViscousState(geom, alphaRad);
    const xRange = 3.5;
    const yRange = xRange * (height / width);
    const toX = (x) => width * 0.5 + (x / xRange) * (width * 0.5);
    const toY = (y) => height * 0.52 - (y / yRange) * (height * 0.5);

    // 1. Pressure coefficient field Cp = 1 - (v/U)^2 (cached per parameter & theme)
    const key = `${alphaDeg}|${camberDeg}|${visc.cfVisc ? Math.round(vInf / 4) : 0}|${visc.cfVisc}|${pal.isDark}|${Math.round(width / 20)}|${Math.round(height / 20)}`;
    if (cpBuf && cacheKey !== key) {
      cacheKey = key;
      const BW = 144;
      const BH = Math.max(76, Math.round(BW * (height / width)));
      cpBuf.width = BW;
      cpBuf.height = BH;
      const bctx = cpBuf.getContext('2d');
      const img = bctx.createImageData(BW, BH);
      const data = img.data;
      const wakeSide = alphaDeg >= -2 ? 1 : -1;
      const sepStrength = 1 - visc.sepFrac;
      for (let j = 0; j < BH; j += 1) {
        const y = yRange * (1.04 - (j / (BH - 1)) * 2);
        for (let i = 0; i < BW; i += 1) {
          const x = -xRange + (i / (BW - 1)) * 2 * xRange;
          const inv = invJoukowsky(x, y, geom);
          const idx = (j * BW + i) * 4;
          if (inv.r <= geom.a * 1.002) {
            data[idx + 3] = 0;
            continue;
          }
          const vel = evalFlowField(x, y, inv, geom, alphaRad, visc, 0);
          let cp = vel ? clamp(1 - vel.speed * vel.speed, -1.6, 1.0) : 0;
          // In viscous separation wake, pressure fails to recover (flat negative base Cp -> pressure drag!)
          if (visc.cfVisc && x > visc.sepX) {
            const wakeHalfH = 0.14 + 0.62 * sepStrength + 0.16 * Math.max(0, x - visc.sepX) * sepStrength;
            const wakeCenterY = wakeSide * (0.14 + 0.22 * sepStrength) + Math.tan(alphaRad * 0.45) * Math.max(0, x - visc.sepX) * 0.55;
            const dyW = (y - wakeCenterY) / Math.max(0.15, wakeHalfH);
            const wMask = Math.exp(-dyW * dyW * 1.45) * (1 - Math.exp(-(x - visc.sepX) * 2.4)) * Math.exp(-Math.max(0, x - 2.4) * 0.6);
            cp = cp * (1 - wMask * 0.78) + -0.45 * wMask * 0.78;
          }
          // Negative Cp (low pressure suction) = cyan/blue, Positive Cp (high pressure) = amber/crimson
          if (pal.isDark) {
            const low = Math.max(0, -cp / 1.4);
            const high = Math.max(0, cp);
            data[idx] = Math.round(17 + high * 175 + low * 10);
            data[idx + 1] = Math.round(20 + high * 72 + low * 130);
            data[idx + 2] = Math.round(30 + low * 190);
            data[idx + 3] = 225;
          } else {
            const low = Math.max(0, -cp / 1.4);
            const high = Math.max(0, cp);
            data[idx] = Math.round(252 - low * 145 + high * 2);
            data[idx + 1] = Math.round(251 - low * 52 - high * 82);
            data[idx + 2] = Math.round(248 - high * 138);
            data[idx + 3] = 225;
          }
        }
      }
      bctx.putImageData(img, 0, 0);
    }
    if (cpBuf) ctx.drawImage(cpBuf, 0, 0, width, height);

    // 2. Streamlines traced via RK2 in physical z-plane + moving tracer dots
    const numStreams = 13;
    ctx.lineWidth = 1.3;
    for (let s = 0; s < numStreams; s += 1) {
      const y0 = -yRange * 0.78 + (s / (numStreams - 1)) * (yRange * 1.56);
      let x = -xRange * 0.98;
      let y = y0 - xRange * Math.tan(alphaRad) * 0.35;
      const pts = [{ x, y }];
      const ds = 0.085;
      for (let step = 0; step < 105; step += 1) {
        const inv1 = invJoukowsky(x, y, geom);
        if (inv1.r <= geom.a * 1.02) break;
        const v1 = evalFlowField(x, y, inv1, geom, alphaRad, visc, simT * 0.6);
        if (!v1 || v1.speed < 0.04) break;
        const mx = x + 0.5 * ds * (v1.vx / v1.speed);
        const my = y + 0.5 * ds * (v1.vy / v1.speed);
        const inv2 = invJoukowsky(mx, my, geom);
        if (inv2.r <= geom.a * 1.02) break;
        const v2 = evalFlowField(mx, my, inv2, geom, alphaRad, visc, simT * 0.6);
        if (!v2 || v2.speed < 0.04) break;
        x += ds * (v2.vx / v2.speed);
        y += ds * (v2.vy / v2.speed);
        pts.push({ x, y, spd: v2.speed });
        if (x > xRange * 1.02 || Math.abs(y) > yRange * 1.25) break;
      }

      ctx.strokeStyle = pal.isDark ? 'rgba(241, 245, 249, 0.45)' : 'rgba(20, 20, 22, 0.38)';
      ctx.beginPath();
      pts.forEach((p, idx) => {
        const px = toX(p.x);
        const py = toY(p.y);
        if (idx === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      });
      ctx.stroke();

      // Animated fluid tracer dot moving along streamline proportional to local speed
      if (pts.length > 10) {
        const phaseIdx = ((simT * (vInf / 35) * 28 + s * 17) % (pts.length - 1));
        const p = pts[Math.floor(phaseIdx)];
        ctx.fillStyle = (p.spd || 1) > 1.12 ? pal.accent : pal.amber;
        ctx.beginPath();
        ctx.arc(toX(p.x), toY(p.y), 2.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // 2b. Viscous boundary layer sheath + separated wake recirculation vortices (when kernel-hook active)
    let sepPtCanvas = null;
    const foilPts = [];
    const foilN = 120;
    for (let i = 0; i <= foilN; i += 1) {
      const th = (i / foilN) * Math.PI * 2;
      const zx = geom.mx + geom.a * Math.cos(th);
      const zy = geom.my + geom.a * Math.sin(th);
      const p = joukowsky(zx, zy);
      foilPts.push({ x: p.x, y: p.y, th });
    }

    if (visc.cfVisc) {
      const wakeSide = alphaDeg >= -2 ? 1 : -1;
      const sepStrength = 1 - visc.sepFrac;

      // Find separation point on suction side of airfoil
      let bestSep = foilPts[0];
      let bestDist = Infinity;
      for (const fp of foilPts) {
        if ((wakeSide > 0 && fp.y >= -0.05) || (wakeSide < 0 && fp.y <= 0.05)) {
          const d = Math.abs(fp.x - visc.sepX);
          if (d < bestDist) {
            bestDist = d;
            bestSep = fp;
          }
        }
      }
      sepPtCanvas = { x: toX(bestSep.x), y: toY(bestSep.y), physX: bestSep.x, physY: bestSep.y };

      // Draw translucent laminar-to-turbulent viscous boundary layer sheath around airfoil
      ctx.save();
      ctx.beginPath();
      for (let i = 0; i <= foilN; i += 1) {
        const th = (i / foilN) * Math.PI * 2;
        const p0 = foilPts[i];
        const xFrac = clamp((p0.x + 1.8) / 3.5, 0.02, 1);
        const blGrow = (0.045 + 0.095 * Math.sqrt(xFrac)) * clamp(visc.deltaOverL * 220, 0.55, 1.35);
        const zx = geom.mx + (geom.a + blGrow) * Math.cos(th);
        const zy = geom.my + (geom.a + blGrow) * Math.sin(th);
        const po = joukowsky(zx, zy);
        if (i === 0) ctx.moveTo(toX(po.x), toY(po.y));
        else ctx.lineTo(toX(po.x), toY(po.y));
      }
      ctx.closePath();
      ctx.fillStyle = pal.isDark ? 'rgba(245, 158, 11, 0.16)' : 'rgba(180, 83, 9, 0.14)';
      ctx.fill();
      ctx.strokeStyle = pal.amber;
      ctx.lineWidth = 1.2;
      ctx.setLineDash([3, 3]);
      ctx.stroke();
      ctx.setLineDash([]);

      // Draw separated low-speed recirculating wake cone behind separation point
      const wakeEndX = xRange * 0.96;
      const wakeTopEndY = bestSep.y + wakeSide * (0.28 + 0.72 * sepStrength) + Math.tan(alphaRad * 0.4) * (wakeEndX - bestSep.x);
      const tePt = foilPts[0];
      const wakeBotEndY = tePt.y - wakeSide * (0.14 + 0.24 * sepStrength) + Math.tan(alphaRad * 0.25) * (wakeEndX - tePt.x);

      ctx.beginPath();
      ctx.moveTo(toX(bestSep.x), toY(bestSep.y));
      ctx.quadraticCurveTo(
        toX((bestSep.x + wakeEndX) * 0.45),
        toY(bestSep.y + wakeSide * (0.24 + 0.56 * sepStrength)),
        toX(wakeEndX),
        toY(wakeTopEndY)
      );
      ctx.lineTo(toX(wakeEndX), toY(wakeBotEndY));
      ctx.lineTo(toX(tePt.x), toY(tePt.y));
      ctx.closePath();
      const wGrad = ctx.createLinearGradient(toX(bestSep.x), 0, toX(wakeEndX), 0);
      wGrad.addColorStop(0, pal.isDark ? 'rgba(251, 113, 133, 0.34)' : 'rgba(190, 18, 60, 0.24)');
      wGrad.addColorStop(1, pal.isDark ? 'rgba(251, 113, 133, 0.05)' : 'rgba(190, 18, 60, 0.04)');
      ctx.fillStyle = wGrad;
      ctx.fill();
      ctx.strokeStyle = pal.isDark ? 'rgba(251, 113, 133, 0.55)' : 'rgba(190, 18, 60, 0.45)';
      ctx.lineWidth = 1.2;
      ctx.setLineDash([4, 3]);
      ctx.stroke();
      ctx.setLineDash([]);

      // Animated recirculation eddies inside separated wake
      const nEddies = 4;
      for (let e = 0; e < nEddies; e += 1) {
        const fracE = ((e / nEddies) + simT * 0.26) % 1;
        const ex = bestSep.x + 0.32 + fracE * (wakeEndX - bestSep.x - 0.5);
        const eyBase = (bestSep.y + tePt.y) * 0.5 + wakeSide * (0.08 + 0.22 * sepStrength * fracE) + Math.tan(alphaRad * 0.32) * (ex - bestSep.x);
        const ey = eyBase + (e % 2 === 0 ? 1 : -1) * (0.08 + 0.12 * sepStrength);
        const er = (8 + 11 * sepStrength) * (0.65 + 0.5 * fracE);
        const dir = e % 2 === 0 ? 1 : -1;
        const spin = simT * 3.8 * dir + e * 1.4;
        ctx.strokeStyle = pal.isDark ? 'rgba(251, 113, 133, 0.72)' : 'rgba(190, 18, 60, 0.62)';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.arc(toX(ex), toY(ey), er, spin, spin + Math.PI * 1.45);
        ctx.stroke();
      }
      ctx.restore();
    }

    // 3. Draw Joukowsky airfoil silhouette
    ctx.beginPath();
    for (let i = 0; i <= foilN; i += 1) {
      const p = foilPts[i];
      const px = toX(p.x);
      const py = toY(p.y);
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fillStyle = pal.isDark ? '#1E293B' : '#334155';
    ctx.fill();
    ctx.strokeStyle = pal.ink;
    ctx.lineWidth = 1.8;
    ctx.stroke();

    // Mark boundary-layer separation point S on airfoil when viscous mode active
    if (visc.cfVisc && sepPtCanvas) {
      ctx.save();
      ctx.fillStyle = pal.crimson;
      ctx.beginPath();
      ctx.arc(sepPtCanvas.x, sepPtCanvas.y, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = pal.bg;
      ctx.lineWidth = 1.4;
      ctx.stroke();
      ctx.font = '700 10px system-ui, sans-serif';
      ctx.fillStyle = pal.crimson;
      ctx.textAlign = 'left';
      ctx.fillText(`分离点 x_s/c=${Math.round(visc.sepFrac * 100)}%`, sepPtCanvas.x + 6, sepPtCanvas.y - 8);
      ctx.restore();
    }

    // Lift & Drag vectors from center of pressure
    const cl = visc.clEff;
    const liftPx = clamp(cl * 38, -58, 74);
    const cpX = toX(-0.2);
    const cpY = toY(0.05);

    if (visc.cfVisc) {
      // Dashed ideal inviscid lift arrow for comparison
      const idealLiftPx = clamp(visc.clIdeal * 38, -58, 74);
      ctx.save();
      ctx.setLineDash([4, 3]);
      ctx.strokeStyle = pal.ink3;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(cpX, cpY);
      ctx.lineTo(cpX, cpY - idealLiftPx);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();

      // Viscous reduced lift arrow
      drawArrow(ctx, cpX, cpY, cpX, cpY - liftPx, pal.emerald, 9, 2.8);
      ctx.fillStyle = pal.emerald;
      ctx.font = '700 10.5px system-ui, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(`黏性升力 C_L=${cl.toFixed(2)} (理想 ${visc.clIdeal.toFixed(2)})`, cpX + 8, cpY - liftPx * 0.72);

      // Non-zero pressure + friction drag arrow (breaks D'Alembert zero-drag paradox!)
      const dragPx = clamp(24 + visc.cdTotal * 125, 22, 92);
      drawArrow(ctx, cpX, cpY, cpX + dragPx, cpY, pal.crimson, 9, 2.8);
      ctx.fillStyle = pal.crimson;
      ctx.font = '700 10.5px system-ui, sans-serif';
      ctx.fillText(`阻力 D (C_D=${visc.cdTotal.toFixed(3)})`, cpX + dragPx + 6, cpY + 4);
    } else {
      drawArrow(ctx, cpX, cpY, cpX, cpY - liftPx, pal.emerald, 9, 2.8);
      ctx.fillStyle = pal.emerald;
      ctx.font = '700 11px system-ui, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(`升力 L (C_L=${cl.toFixed(2)})`, cpX + 8, cpY - liftPx * 0.65);
    }

    ctx.fillStyle = pal.ink;
    ctx.font = '600 11px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(
      visc.cfVisc
        ? '黏性边界层 δ/L~5/√Re · 逆压分离尾涡与压差阻力'
        : '压强场 C_p（青=低压加速 / 橙=高压减速）与茹科夫斯基流线',
      12,
      16
    );

    if (visc.cfVisc) {
      ctx.save();
      const tag = `⚠ 黏性分离模式 · C_D=${visc.cdTotal.toFixed(3)} (破除达朗贝尔零阻力佯谬)`;
      ctx.font = '700 10px system-ui, sans-serif';
      const tw = ctx.measureText(tag).width + 14;
      const rx = width - tw - 10;
      const ry = 6;
      ctx.fillStyle = pal.crimsonSoft;
      ctx.strokeStyle = pal.crimson;
      ctx.lineWidth = 1;
      ctx.beginPath();
      if (ctx.roundRect) ctx.roundRect(rx, ry, tw, 19, 5);
      else ctx.rect(rx, ry, tw, 19);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = pal.crimson;
      ctx.textAlign = 'right';
      ctx.fillText(tag, width - 17, 19);
      ctx.restore();
    }

    // Physical readouts
    const gammaPhys = 0.5 * vInf * visc.chord * cl;
    const dP = 0.5 * visc.rho * vInf * vInf * Math.abs(cl) * 0.65;
    const stallWarn = alphaDeg >= 14;

    if (visc.cfVisc) {
      const ldRatio = Math.abs(cl) / Math.max(1e-4, visc.cdTotal);
      shell.metricsEl.innerHTML = `
        <span class="af-sb-metric ${visc.stallDrop > 0.15 ? 'af-sb-metric--crimson' : 'af-sb-metric--emerald'}">黏性升力 C_L<strong>${cl.toFixed(2)} (理想 ${visc.clIdeal.toFixed(2)})</strong></span>
        <span class="af-sb-metric af-sb-metric--crimson">压差+摩擦阻力 C_D<strong>${visc.cdTotal.toFixed(3)} (破除佯谬)</strong></span>
        <span class="af-sb-metric af-sb-metric--amber">升阻比 C_L/C_D<strong>${ldRatio.toFixed(1)} · x_s=${Math.round(visc.sepFrac * 100)}%c</strong></span>
        <span class="af-sb-metric af-sb-metric--accent">雷诺数 Re / δ/L<strong>${(visc.reynolds / 1e6).toFixed(2)}×10⁶ (${(visc.deltaOverL * 1000).toFixed(2)}‰)</strong></span>
      `;
      shell.setFormula(
        `\\frac{\\delta}{L} \\sim \\frac{5}{\\sqrt{\\mathrm{Re}}} = ${(visc.deltaOverL * 1000).toFixed(2)}\\times 10^{-3},\\quad C_L = ${cl.toFixed(2)},\\quad C_D = ${visc.cdTotal.toFixed(3)} > 0,\\quad C_L/C_D = ${ldRatio.toFixed(1)}`
      );
      shell.setHint(
        `黏性边界层与分离已激活：Re = ${(visc.reynolds / 1e6).toFixed(2)}×10⁶ 下边界层厚度 δ/L ≈ ${(visc.deltaOverL * 1000).toFixed(2)}‰，翼背逆压梯度在 ${Math.round(visc.sepFrac * 100)}% 弦长处触发分离尾涡，压差阻力陡增至 C_D = ${visc.cdTotal.toFixed(3)}，彻底破除理想无黏势流的达朗贝尔零阻力佯谬！`
      );
    } else {
      shell.metricsEl.innerHTML = `
        <span class="af-sb-metric ${stallWarn ? 'af-sb-metric--crimson' : 'af-sb-metric--emerald'}">升力系数 C_L<strong>${cl.toFixed(2)}${stallWarn ? ' (临近失速)' : ''}</strong></span>
        <span class="af-sb-metric af-sb-metric--accent">绕翼环量 Γ<strong>${gammaPhys.toFixed(1)} m²/s</strong></span>
        <span class="af-sb-metric af-sb-metric--amber">上下压差 ΔP<strong>${Math.round(dP)} Pa</strong></span>
        <span class="af-sb-metric">雷诺数 Re<strong>${(visc.reynolds / 1e6).toFixed(2)}×10⁶</strong></span>
      `;
      shell.setFormula(DEFAULT_FORMULA);
      shell.setHint(DEFAULT_HINT);
    }
  }

  let rafId = null;
  let lastTs = 0;
  let alive = true;

  const tick = (ts) => {
    if (!alive) return;
    const dt = lastTs ? clamp((ts - lastTs) / 1000, 0.004, 0.04) : 0.016;
    lastTs = ts;
    simT += dt;
    draw();
    rafId = requestAnimationFrame(tick);
  };

  const aIn = shell.controlsEl.querySelector('[data-c="alpha"]');
  const vIn = shell.controlsEl.querySelector('[data-c="vinf"]');
  const cIn = shell.controlsEl.querySelector('[data-c="camber"]');
  aIn.addEventListener('input', () => {
    alphaDeg = Number(aIn.value);
    shell.controlsEl.querySelector('[data-v="alpha"]').textContent = `${alphaDeg}°`;
  });
  vIn.addEventListener('input', () => {
    vInf = Number(vIn.value);
    shell.controlsEl.querySelector('[data-v="vinf"]').textContent = String(vInf);
  });
  cIn.addEventListener('input', () => {
    camberDeg = Number(cIn.value);
    shell.controlsEl.querySelector('[data-v="camber"]').textContent = `${camberDeg}°`;
  });

  const unbindCf = hostApi?.onCfChange?.(() => {
    cacheKey = '';
    draw();
  });
  const unbind = bindThemeAndResize(containerEl, draw);
  rafId = requestAnimationFrame(tick);

  return () => {
    alive = false;
    if (rafId !== null) cancelAnimationFrame(rafId);
    unbindCf?.();
    unbind();
  };
}

// ============================================================================
// Export Registry of 9 Classical Physics Labs
// ============================================================================
export const CLASSICAL_LABS = {
  coupled_osc: {
    title: '双摆锤耦合简正模与阻尼受迫共振',
    badge: 'MEC-02 · 简正模 / 共振',
    mount: mountCoupledOsc,
  },
  brachistochrone: {
    title: '最速降线与最小作用量变分',
    badge: 'MEC-03 · 欧拉-拉格朗日变分',
    mount: mountBrachistochrone,
  },
  orbital_threebody: {
    title: '拉格朗日点有效势能面与霍曼轨道转移',
    badge: 'MEC-04 · 限制性三体 / 航天变轨',
    mount: mountOrbitalThreebody,
  },
  em_dipole: {
    title: '静电场线、等势线与保罗偶极离子阱',
    badge: 'EM-01 · 库仑高斯 / 静电场',
    mount: mountEmDipole,
  },
  em_wave: {
    title: '麦克斯韦横电磁波与相控阵波束成形',
    badge: 'EM-02 · 5G MIMO / 相控阵雷达',
    mount: mountEmWave,
  },
  interferometry: {
    title: '迈克尔逊激光干涉仪与 LIGO 亚质子测距',
    badge: 'EM-03 · 精密光学干涉 / LIGO',
    mount: mountInterferometry,
  },
  carnot_engine: {
    title: '卡诺热机 P-V 与 T-S 双视图循环',
    badge: 'THM-01 · 热力学第二定律 / 熵',
    mount: mountCarnotEngine,
  },
  maxwell_gas: {
    title: '麦克斯韦-玻尔兹曼分子热运动与速率分布',
    badge: 'THM-02 · 统计物理 / 弹性碰撞',
    mount: mountMaxwellGas,
  },
  fluid_bernoulli: {
    title: '机翼茹科夫斯基流线、环量升力与雷诺数',
    badge: 'AST-01 · 伯努利 / 库塔-茹科夫斯基',
    mount: mountFluidBernoulli,
  },
};
