// 格物天枢 · QuantaForge V2.0 — Strongly Correlated, QFT, Particle & Cosmology Frontier Labs (8 Labs)
// 1. mott_spintronics      — CND-05 · Mott-Hubbard Metal-Insulator Transition & GMR Spin Valve
// 2. feynman_path_qft      — PRT-02 · Feynman Path Integral & Stationary-Phase Cornu Spiral
// 3. higgs_mexican_hat     — PRT-03 · Higgs Mechanism & 3D Mexican Hat Spontaneous Symmetry Breaking
// 4. wu_parity_neutrino    — PRT-04 · Wu Co-60 Parity Violation Mirror & 3-Flavor Neutrino Oscillation
// 5. qcd_running_rg        — PRT-05 · QCD Color Flux Tube String Breaking & RG Running Couplings
// 6. stellar_chandrasekhar — AST-02 · Electron Degeneracy Pressure & Chandrasekhar Collapse Limit
// 7. friedmann_cosmos      — AST-03 · RK4 Friedmann Cosmology & Dark Energy Accelerated Expansion
// 8. mhd_alfven_mirror     — AST-04 · Magnetic Mirror Loss Cone & Frozen-In Transverse Alfvén Waves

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

function setShellMetrics(shell, items) {
  if (typeof shell.setMetrics === 'function') {
    shell.setMetrics(items);
    return;
  }
  if (!shell.metricsEl) return;
  shell.metricsEl.innerHTML = items
    .map((item) => {
      const tone = item.tone ? ` af-sb-metric--${item.tone}` : '';
      return `<span class="af-sb-metric${tone}">${item.label}<strong>${item.value}</strong></span>`;
    })
    .join('');
}

function mountModeTabs(shell, modes, activeKey, onChange) {
  const tabsEl = document.createElement('div');
  tabsEl.className = 'af-sb-tabs';
  tabsEl.innerHTML = modes
    .map(
      (m) =>
        `<button type="button" class="af-sb-tab${m.key === activeKey ? ' is-active' : ''}" data-mode="${m.key}">${m.label}</button>`
    )
    .join('');
  const badgeEl = shell.headEl.querySelector('.af-sb-badge');
  if (badgeEl) shell.headEl.insertBefore(tabsEl, badgeEl);
  else shell.headEl.appendChild(tabsEl);

  const buttons = Array.from(tabsEl.querySelectorAll('.af-sb-tab'));
  const onClick = (e) => {
    const btn = e.target.closest('.af-sb-tab');
    if (!btn) return;
    const next = btn.dataset.mode;
    buttons.forEach((b) => b.classList.toggle('is-active', b.dataset.mode === next));
    onChange(next);
  };
  tabsEl.addEventListener('click', onClick);
  return {
    tabsEl,
    setActive(key) {
      buttons.forEach((b) => b.classList.toggle('is-active', b.dataset.mode === key));
    },
    destroy() {
      tabsEl.removeEventListener('click', onClick);
    },
  };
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
  ctx.fillStyle = pal.isDark ? 'rgba(255,255,255,0.02)' : 'rgba(20,20,22,0.015)';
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
    ctx.fillText(title, x + 9, y + 7);
  }
  if (rightTag) {
    ctx.font = `600 10.5px ${FONT_MONO}`;
    ctx.fillStyle = pal.ink3;
    ctx.textAlign = 'right';
    ctx.textBaseline = 'top';
    ctx.fillText(rightTag, x + w - 9, y + 7);
  }
  ctx.restore();
}

// ============================================================================
// LAB 1: mott_spintronics — Mott-Hubbard Transition & GMR Spin Valve
// ============================================================================
function mountMottSpintronicsLab(containerEl) {
  const UC = 6.0; // DMFT Mott critical U_c / t for Bethe lattice half-filling
  const shell = createLabShell(containerEl, {
    title: '实时仿真 · 莫特绝缘体与 GMR 自旋阀',
    badge: 'CND-05 · 强关联电子 / 自旋电子学',
    formula:
      'H = -t\\sum_{\\langle i,j\\rangle,\\sigma} c_{i\\sigma}^\\dagger c_{j\\sigma} + U\\sum_i n_{i\\uparrow}n_{i\\downarrow},\\quad Z = 1 - (U/U_c)^2',
    hint: '拖动库仑排斥 U/t 穿越临界点 U_c/t ≈ 6.0：准粒子峰权重 Z 归零、有效质量 m*/m 发散，能谱劈裂为下/上 Hubbard 带并打开莫特能隙 Δ_M，电子冻结为单占据态。',
  });

  const rand = mulberry32(20260501);
  const state = {
    mode: 'mott', // 'mott' | 'gmr'
    uRatio: 4.2,
    temp: 0.12,
    thetaDeg: 0,
    mrMax: 0.85,
    running: true,
    time: 0,
    // Mott lattice 4x3 = 12 sites, half-filling: 6 up + 6 down
    cols: 4,
    rows: 3,
    electrons: [],
    // GMR flowing carriers
    carriers: [],
  };

  function initMottLattice() {
    state.electrons = [];
    const total = state.cols * state.rows;
    for (let i = 0; i < total; i++) {
      const col = i % state.cols;
      const row = Math.floor(i / state.cols);
      const spin = (col + row) % 2 === 0 ? 1 : -1;
      state.electrons.push({
        spin,
        homeSite: i,
        fromSite: i,
        toSite: i,
        hopT: 1,
        hopDur: 0.55 + rand() * 0.3,
        wait: rand() * 0.8,
        phase: rand() * Math.PI * 2,
      });
    }
  }

  function initGmrCarriers() {
    state.carriers = [];
    for (let i = 0; i < 22; i++) {
      state.carriers.push({
        x: rand(),
        y: 0.14 + (i % 11) * 0.072 + (rand() - 0.5) * 0.02,
        vy: 0,
        spin: i % 2 === 0 ? 1 : -1,
        scatterFlash: 0,
        speed: 0.24 + rand() * 0.08,
      });
    }
  }

  initMottLattice();
  initGmrCarriers();

  function renderControls() {
    if (state.mode === 'mott') {
      shell.controlsEl.innerHTML = `
        <div class="af-sb-ctrl">
          <label>库仑排斥 U/t</label>
          <input type="range" data-k="uRatio" min="0.0" max="12.0" step="0.1" value="${state.uRatio.toFixed(1)}" />
          <span class="af-sb-val" data-v="uRatio">${state.uRatio.toFixed(1)}</span>
        </div>
        <div class="af-sb-ctrl">
          <label>热涨落 k<sub>B</sub>T/t</label>
          <input type="range" data-k="temp" min="0.02" max="0.60" step="0.02" value="${state.temp.toFixed(2)}" />
          <span class="af-sb-val" data-v="temp">${state.temp.toFixed(2)}</span>
        </div>
        <div class="af-sb-presets">
          <button type="button" class="af-sb-btn" data-preset="metal">金属 1.2</button>
          <button type="button" class="af-sb-btn" data-preset="corr">强关联 4.8</button>
          <button type="button" class="af-sb-btn" data-preset="crit">临界 6.0</button>
          <button type="button" class="af-sb-btn" data-preset="mott">莫特绝缘 9.6</button>
          <button type="button" class="af-sb-btn" data-action="toggle">${state.running ? '暂停' : '继续'}</button>
          <button type="button" class="af-sb-btn" data-action="reset">重置</button>
        </div>
      `;
      shell.setFormula(
        'H = -t\\sum_{\\langle i,j\\rangle,\\sigma} c_{i\\sigma}^\\dagger c_{j\\sigma} + U\\sum_i n_{i\\uparrow}n_{i\\downarrow},\\quad \\Delta_M = \\max(0,\\, U - U_c)'
      );
      shell.setHint(
        'U/t < 6.0 时费米面存在相干准粒子峰（金属态），电子可跃迁形成双占据；穿越 U_c/t = 6.0 后准粒子权重 Z→0，能谱劈裂为下/上 Hubbard 带，每格点冻结 1 个电子并呈现反铁磁超交换。'
      );
    } else {
      shell.controlsEl.innerHTML = `
        <div class="af-sb-ctrl">
          <label>磁化夹角 θ</label>
          <input type="range" data-k="thetaDeg" min="0" max="180" step="1" value="${Math.round(state.thetaDeg)}" />
          <span class="af-sb-val" data-v="thetaDeg">${Math.round(state.thetaDeg)}°</span>
        </div>
        <div class="af-sb-ctrl">
          <label>最大 GMR 比</label>
          <input type="range" data-k="mrMax" min="0.20" max="1.40" step="0.05" value="${state.mrMax.toFixed(2)}" />
          <span class="af-sb-val" data-v="mrMax">${Math.round(state.mrMax * 100)}%</span>
        </div>
        <div class="af-sb-presets">
          <button type="button" class="af-sb-btn" data-preset="p0">平行 P (0°)</button>
          <button type="button" class="af-sb-btn" data-preset="p90">正交 (90°)</button>
          <button type="button" class="af-sb-btn" data-preset="p180">反平行 AP (180°)</button>
          <button type="button" class="af-sb-btn" data-action="toggle">${state.running ? '暂停' : '继续'}</button>
          <button type="button" class="af-sb-btn" data-action="reset">重置</button>
        </div>
      `;
      shell.setFormula(
        'R(\\theta) = R_P + (R_{AP} - R_P)\\sin^2\\!\\left(\\frac{\\theta}{2}\\right),\\quad \\mathrm{GMR} = \\frac{R_{AP}-R_P}{R_P}'
      );
      shell.setHint(
        '莫特双电流模型：平行态 (θ=0°) 下自旋向上电子在两铁磁层均畅通无阻形成“短路”低阻态；反平行态 (θ=180°) 下两类自旋电子必在一层遭受强散射，电阻显著飙升。'
      );
    }
    bindControls();
  }

  function bindControls() {
    const inputs = shell.controlsEl.querySelectorAll('input[type="range"]');
    inputs.forEach((inp) => {
      inp.addEventListener('input', () => {
        const k = inp.dataset.k;
        const val = parseFloat(inp.value);
        state[k] = val;
        const out = shell.controlsEl.querySelector(`[data-v="${k}"]`);
        if (out) {
          if (k === 'thetaDeg') out.textContent = `${Math.round(val)}°`;
          else if (k === 'mrMax') out.textContent = `${Math.round(val * 100)}%`;
          else out.textContent = k === 'uRatio' ? val.toFixed(1) : val.toFixed(2);
        }
        draw();
      });
    });

    shell.controlsEl.querySelectorAll('[data-preset]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const p = btn.dataset.preset;
        if (p === 'metal') state.uRatio = 1.2;
        else if (p === 'corr') state.uRatio = 4.8;
        else if (p === 'crit') state.uRatio = 6.0;
        else if (p === 'mott') state.uRatio = 9.6;
        else if (p === 'p0') state.thetaDeg = 0;
        else if (p === 'p90') state.thetaDeg = 90;
        else if (p === 'p180') state.thetaDeg = 180;
        renderControls();
        draw();
      });
    });

    const toggleBtn = shell.controlsEl.querySelector('[data-action="toggle"]');
    if (toggleBtn) {
      toggleBtn.addEventListener('click', () => {
        state.running = !state.running;
        toggleBtn.textContent = state.running ? '暂停' : '继续';
      });
    }
    const resetBtn = shell.controlsEl.querySelector('[data-action="reset"]');
    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        if (state.mode === 'mott') {
          state.uRatio = 4.2;
          state.temp = 0.12;
          initMottLattice();
        } else {
          state.thetaDeg = 0;
          state.mrMax = 0.85;
          initGmrCarriers();
        }
        state.running = true;
        renderControls();
        draw();
      });
    }
  }

  const tabs = mountModeTabs(
    shell,
    [
      { key: 'mott', label: '① 莫特-哈伯德相变' },
      { key: 'gmr', label: '② GMR 自旋阀' },
    ],
    state.mode,
    (next) => {
      state.mode = next;
      renderControls();
      draw();
    }
  );

  // Semi-elliptic + Lorentzian broadened spectral function A(omega)
  function evalMottDOS(w, uRatio, temp) {
    const x = uRatio / UC;
    const Z = x < 1 ? Math.max(0, 1 - x * x) : 0;
    const D = 2.0; // half-bandwidth in units of t
    // Coherent quasiparticle peak near Fermi level
    let aQP = 0;
    if (Z > 0.004) {
      const wQP = Math.max(0.18, Z * D);
      const u = w / wQP;
      if (Math.abs(u) < 1) {
        aQP = Z * (2 / (Math.PI * wQP)) * Math.sqrt(Math.max(0, 1 - u * u));
      }
      // Subtle thermal broadening tail
      const gamma = 0.08 + temp * 0.45;
      aQP = 0.84 * aQP + 0.16 * Z * (gamma / (Math.PI * (w * w + gamma * gamma)));
    }
    // Lower and Upper Hubbard bands centered at +-U/2 (smoothly separated as U increases)
    const hubWeight = 1 - Z;
    let aHub = 0;
    if (hubWeight > 0.002) {
      const center = 0.5 * uRatio;
      const halfW = 1.65 + 0.35 * Math.exp(-uRatio / 3);
      const soft = 0.16 + temp * 0.4;
      for (const sgn of [-1, 1]) {
        const dw = w - sgn * center;
        const u = dw / halfW;
        let semi = 0;
        if (Math.abs(u) < 1) {
          semi = (2 / (Math.PI * halfW)) * Math.sqrt(Math.max(0, 1 - u * u));
        }
        const lor = (soft / Math.PI) / (dw * dw + soft * soft);
        aHub += 0.5 * hubWeight * (0.88 * semi + 0.12 * lor);
      }
    }
    return aQP + aHub;
  }

  function stepMott(dt) {
    const Z = state.uRatio < UC ? Math.max(0, 1 - Math.pow(state.uRatio / UC, 2)) : 0;
    const hopProb = 0.06 + 2.4 * Z + 0.45 * state.temp * Math.exp(-Math.max(0, state.uRatio - 2) / 3.5);
    const total = state.cols * state.rows;

    for (const el of state.electrons) {
      if (el.hopT < 1) {
        el.hopT = Math.min(1, el.hopT + dt / el.hopDur);
        if (el.hopT >= 1) {
          el.fromSite = el.toSite;
          el.wait = 0.25 + rand() * 0.75;
        }
      } else {
        el.wait -= dt * hopProb;
        if (el.wait <= 0) {
          // If strongly insulating, mostly return to homeSite if displaced, else remain frozen
          if (Z < 0.05 && el.fromSite !== el.homeSite) {
            el.toSite = el.homeSite;
            el.hopT = 0;
            el.hopDur = 0.42;
          } else if (Z > 0.04 || rand() < 0.08 * state.temp) {
            const c = el.fromSite % state.cols;
            const r = Math.floor(el.fromSite / state.cols);
            const nbrs = [];
            if (c > 0) nbrs.push(el.fromSite - 1);
            if (c < state.cols - 1) nbrs.push(el.fromSite + 1);
            if (r > 0) nbrs.push(el.fromSite - state.cols);
            if (r < state.rows - 1) nbrs.push(el.fromSite + state.cols);
            const target = nbrs[Math.floor(rand() * nbrs.length)];
            // Pauli exclusion: cannot hop onto same spin; double occupancy penalized by U
            const sameSpin = state.electrons.some(
              (o) => o !== el && o.spin === el.spin && (o.toSite === target || (o.hopT >= 1 && o.fromSite === target))
            );
            const oppSpin = state.electrons.some(
              (o) => o !== el && o.spin !== el.spin && (o.toSite === target || (o.hopT >= 1 && o.fromSite === target))
            );
            const boltz = oppSpin ? Math.exp(-state.uRatio / (1.8 + 4 * state.temp)) : 1;
            if (!sameSpin && rand() < boltz && target >= 0 && target < total) {
              el.toSite = target;
              el.hopT = 0;
              el.hopDur = 0.36 + (1 - Z) * 0.25;
            } else {
              el.wait = 0.35 + rand() * 0.5;
            }
          } else {
            el.wait = 0.5 + rand() * 0.5;
          }
        }
      }
    }
  }

  function stepGmr(dt) {
    const thRad = (state.thetaDeg * Math.PI) / 180;
    const alignFreeUp = Math.cos(thRad / 2) ** 2; // prob spin-up aligns with free layer
    for (const c of state.carriers) {
      // Zones: [0.06, 0.36] Fixed FM (pinned UP), [0.36, 0.58] Cu Spacer, [0.58, 0.90] Free FM (angle theta)
      let scatterRate = 0.2;
      if (c.x >= 0.08 && c.x <= 0.36) {
        scatterRate = c.spin === 1 ? 0.15 : 4.2 * (0.4 + state.mrMax);
      } else if (c.x >= 0.58 && c.x <= 0.88) {
        const mismatch = c.spin === 1 ? 1 - alignFreeUp : alignFreeUp;
        scatterRate = 0.15 + 4.4 * mismatch * (0.4 + state.mrMax);
      }
      const effSpeed = c.speed / (1 + 0.35 * scatterRate);
      c.x += effSpeed * dt;
      if (rand() < scatterRate * dt * 1.6) {
        c.vy = (rand() - 0.5) * 0.42;
        c.scatterFlash = 1.0;
      }
      c.y = clamp(c.y + c.vy * dt, 0.12, 0.88);
      c.vy *= Math.exp(-4.5 * dt);
      c.scatterFlash = Math.max(0, c.scatterFlash - dt * 2.8);
      if (c.x > 0.96) {
        c.x = 0.03;
        c.y = 0.15 + rand() * 0.70;
        c.vy = 0;
      }
    }
  }

  function drawMottView(ctx, W, H, pal) {
    const pad = 10;
    const gap = 10;
    const leftW = Math.round((W - pad * 2 - gap) * 0.44);
    const rightW = W - pad * 2 - gap - leftW;
    const leftX = pad;
    const rightX = pad + leftW + gap;
    const panelH = H - pad * 2;

    const xRatio = state.uRatio / UC;
    const Z = xRatio < 1 ? Math.max(0, 1 - xRatio * xRatio) : 0;
    const gapM = Math.max(0, state.uRatio - UC);
    const mStar = Z > 0.02 ? 1 / Z : Infinity;
    const phaseLabel = Z > 0.35 ? '金属相 (巡游电子)' : Z > 0.02 ? '强关联坏金属' : '莫特绝缘相 (单占据冻结)';

    // Left panel: Hubbard Lattice
    drawPanelFrame(ctx, leftX, pad, leftW, panelH, pal, 'Hubbard 晶格电子态', `U/t=${fmt(state.uRatio, 1)}`);

    const gridPadX = 24;
    const gridPadTop = 44;
    const gridPadBot = 36;
    const cellW = (leftW - gridPadX * 2) / Math.max(1, state.cols - 1);
    const cellH = (panelH - gridPadTop - gridPadBot) / Math.max(1, state.rows - 1);
    const sitePos = (idx) => {
      const c = idx % state.cols;
      const r = Math.floor(idx / state.cols);
      return {
        x: leftX + gridPadX + c * cellW,
        y: pad + gridPadTop + r * cellH,
      };
    };

    // Draw lattice bonds
    ctx.save();
    ctx.strokeStyle = pal.axis;
    ctx.lineWidth = 1.4;
    if (Z < 0.05) ctx.setLineDash([4, 3]);
    for (let r = 0; r < state.rows; r++) {
      for (let c = 0; c < state.cols; c++) {
        const p = sitePos(r * state.cols + c);
        if (c < state.cols - 1) {
          const pr = sitePos(r * state.cols + c + 1);
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(pr.x, pr.y);
          ctx.stroke();
        }
        if (r < state.rows - 1) {
          const pd = sitePos((r + 1) * state.cols + c);
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(pd.x, pd.y);
          ctx.stroke();
        }
      }
    }
    ctx.setLineDash([]);

    // Count site occupancies
    const occ = new Array(state.cols * state.rows).fill(0);
    for (const el of state.electrons) {
      if (el.hopT >= 0.9) occ[el.toSite]++;
    }

    // Draw lattice sites
    for (let i = 0; i < state.cols * state.rows; i++) {
      const p = sitePos(i);
      const isDouble = occ[i] >= 2;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 13, 0, Math.PI * 2);
      ctx.fillStyle = isDouble
        ? pal.amberSoft
        : pal.isDark
          ? 'rgba(255,255,255,0.04)'
          : 'rgba(20,20,22,0.035)';
      ctx.fill();
      ctx.lineWidth = isDouble ? 1.8 : 1.2;
      ctx.strokeStyle = isDouble ? pal.amber : pal.axis;
      ctx.stroke();
    }

    // Draw electrons with spin arrows
    const siteSlots = new Array(state.cols * state.rows).fill(0);
    for (const el of state.electrons) {
      const p1 = sitePos(el.fromSite);
      const p2 = sitePos(el.toSite);
      const s = el.hopT * el.hopT * (3 - 2 * el.hopT);
      let ex = p1.x + (p2.x - p1.x) * s;
      let ey = p1.y + (p2.y - p1.y) * s;
      if (el.hopT >= 0.9 && occ[el.toSite] >= 2) {
        const slot = siteSlots[el.toSite]++;
        ex += slot === 0 ? -5.5 : 5.5;
      } else if (el.hopT >= 1) {
        // Zero-point / thermal jitter (smaller when Mott frozen)
        const amp = Z > 0.05 ? 1.8 : 0.7;
        ex += Math.cos(state.time * 4 + el.phase) * amp;
        ey += Math.sin(state.time * 3.6 + el.phase) * amp;
      }
      const col = el.spin > 0 ? pal.accent : pal.crimson;
      ctx.beginPath();
      ctx.arc(ex, ey, 6.2, 0, Math.PI * 2);
      ctx.fillStyle = col;
      ctx.fill();
      // Spin indicator arrow inside/over electron
      const dir = el.spin > 0 ? -1 : 1;
      drawArrow(ctx, ex, ey - dir * 5.2, ex, ey + dir * 6.5, '#FFFFFF', 1.6, 4.5);
    }

    // Bottom status pill on lattice
    drawPill(ctx, phaseLabel, leftX + leftW / 2, pad + panelH - 16, {
      bg: Z > 0.05 ? pal.accentSoft : pal.crimsonSoft,
      border: Z > 0.05 ? pal.accent : pal.crimson,
      color: Z > 0.05 ? pal.accent : pal.crimson,
    });
    ctx.restore();

    // Right panel: Spectral Function / DOS A(omega)
    drawPanelFrame(ctx, rightX, pad, rightW, panelH, pal, '单粒子态密度 A(ω) · 莫特劈裂', `ΔM=${fmt(gapM, 2)}t`);
    const px = rightX + 36;
    const py = pad + 32;
    const pw = Math.max(80, rightW - 50);
    const ph = Math.max(80, panelH - 64);

    const wMin = -8.5;
    const wMax = 8.5;
    const aMax = 0.52;
    const mapW = (w) => px + ((w - wMin) / (wMax - wMin)) * pw;
    const mapA = (a) => py + ph - clamp(a / aMax, 0, 1.02) * ph;

    ctx.save();
    // Grid
    ctx.strokeStyle = pal.grid;
    ctx.lineWidth = 1;
    for (const wTick of [-6, -3, 0, 3, 6]) {
      const gx = mapW(wTick);
      ctx.beginPath();
      ctx.moveTo(gx, py);
      ctx.lineTo(gx, py + ph);
      ctx.stroke();
    }

    // Axes
    ctx.strokeStyle = pal.axis;
    ctx.beginPath();
    ctx.moveTo(px, py);
    ctx.lineTo(px, py + ph);
    ctx.lineTo(px + pw, py + ph);
    ctx.stroke();

    // Filled occupied states (w <= 0)
    const steps = 220;
    ctx.beginPath();
    ctx.moveTo(mapW(wMin), py + ph);
    for (let i = 0; i <= steps; i++) {
      const w = wMin + ((0 - wMin) * i) / steps;
      const a = evalMottDOS(w, state.uRatio, state.temp);
      ctx.lineTo(mapW(w), mapA(a));
    }
    ctx.lineTo(mapW(0), py + ph);
    ctx.closePath();
    ctx.fillStyle = pal.accentSoft;
    ctx.fill();

    // Full DOS curve
    ctx.strokeStyle = pal.accent;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    for (let i = 0; i <= steps; i++) {
      const w = wMin + ((wMax - wMin) * i) / steps;
      const a = evalMottDOS(w, state.uRatio, state.temp);
      const cx = mapW(w);
      const cy = mapA(a);
      if (i === 0) ctx.moveTo(cx, cy);
      else ctx.lineTo(cx, cy);
    }
    ctx.stroke();

    // Fermi level line
    const xF = mapW(0);
    ctx.strokeStyle = pal.emerald;
    ctx.lineWidth = 1.4;
    ctx.setLineDash([4, 3]);
    ctx.beginPath();
    ctx.moveTo(xF, py);
    ctx.lineTo(xF, py + ph);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.font = `600 10.5px ${FONT_MONO}`;
    ctx.fillStyle = pal.emerald;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'bottom';
    ctx.fillText('E_F=0', xF, py - 2);

    // Annotate LHB, UHB, QP peak or Mott Gap
    if (state.uRatio > 2.0) {
      const lhbX = mapW(-state.uRatio * 0.5);
      const uhbX = mapW(state.uRatio * 0.5);
      ctx.font = `600 10.5px ${FONT_SANS}`;
      ctx.fillStyle = pal.crimson;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      if (lhbX > px + 22) ctx.fillText('下 Hubbard 带', lhbX, py + 6);
      if (uhbX < px + pw - 22) ctx.fillText('上 Hubbard 带', uhbX, py + 6);
    }

    if (gapM > 0.25) {
      const gL = mapW(-gapM * 0.5);
      const gR = mapW(gapM * 0.5);
      ctx.fillStyle = pal.crimsonSoft;
      ctx.fillRect(gL, py + 22, gR - gL, ph - 22);
      const midY = py + ph * 0.52;
      drawArrow(ctx, gL + 2, midY, gR - 2, midY, pal.crimson, 1.6, 6);
      drawArrow(ctx, gR - 2, midY, gL + 2, midY, pal.crimson, 1.6, 6);
      drawPill(ctx, `莫特能隙 ΔM=${fmt(gapM, 1)}t`, xF, midY - 18, {
        bg: pal.bg,
        border: pal.crimson,
        color: pal.crimson,
      });
    } else if (Z > 0.1) {
      drawPill(ctx, `准粒子峰 Z=${fmt(Z, 2)}`, xF, py + 24, {
        bg: pal.bg,
        border: pal.emerald,
        color: pal.emerald,
      });
    }

    // X-axis ticks
    ctx.font = `500 10.5px ${FONT_MONO}`;
    ctx.fillStyle = pal.ink3;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    for (const wTick of [-6, -3, 0, 3, 6]) {
      ctx.fillText(`${wTick}`, mapW(wTick), py + ph + 5);
    }
    ctx.textAlign = 'right';
    ctx.fillText('ω/t', px + pw, py + ph + 17);
    ctx.restore();

    const dblOcc = 0.25 * Math.max(0, 1 - state.uRatio / UC) + 0.03 * state.temp * Math.exp(-state.uRatio / 4);
    setShellMetrics(shell, [
      { label: '排斥比 U/t', value: fmt(state.uRatio, 1), tone: 'accent' },
      { label: '准粒子权重 Z', value: fmt(Z, 3), tone: Z > 0.05 ? 'emerald' : 'crimson' },
      { label: '有效质量 m*/m', value: Number.isFinite(mStar) ? fmt(mStar, 2) : '∞ (局域)', tone: 'amber' },
      { label: '莫特能隙 ΔM', value: `${fmt(gapM, 2)} t`, tone: gapM > 0 ? 'crimson' : '' },
      { label: '双占据 ⟨n↑n↓⟩', value: fmt(dblOcc, 3) },
    ]);
  }

  function drawGmrView(ctx, W, H, pal) {
    const pad = 10;
    const gap = 10;
    const leftW = Math.round((W - pad * 2 - gap) * 0.56);
    const rightW = W - pad * 2 - gap - leftW;
    const leftX = pad;
    const rightX = pad + leftW + gap;
    const panelH = H - pad * 2;

    const thRad = (state.thetaDeg * Math.PI) / 180;
    const rRatio = 1 + state.mrMax * Math.sin(thRad / 2) ** 2;

    // Left panel: Spin Valve Cross-Section & Spin-Dependent Scattering
    drawPanelFrame(
      ctx,
      leftX,
      pad,
      leftW,
      panelH,
      pal,
      'FM / Cu / FM 自旋阀双通道散射',
      `θ=${Math.round(state.thetaDeg)}°`
    );

    const sx = leftX + 14;
    const sy = pad + 32;
    const sw = leftW - 28;
    const sh = panelH - 56;

    const fm1X = sx + sw * 0.08;
    const fm1W = sw * 0.28;
    const cuX = fm1X + fm1W;
    const cuW = sw * 0.22;
    const fm2X = cuX + cuW;
    const fm2W = sw * 0.28;

    ctx.save();
    // Layer blocks
    ctx.fillStyle = pal.accentSoft;
    ctx.strokeStyle = pal.accent;
    ctx.lineWidth = 1.4;
    drawRoundedRect(ctx, fm1X, sy, fm1W, sh, 6);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = pal.amberSoft;
    ctx.strokeStyle = pal.amber;
    drawRoundedRect(ctx, cuX, sy, cuW, sh, 4);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = pal.isDark ? 'rgba(167,139,250,0.16)' : 'rgba(124,58,237,0.11)';
    ctx.strokeStyle = pal.violet;
    drawRoundedRect(ctx, fm2X, sy, fm2W, sh, 6);
    ctx.fill();
    ctx.stroke();

    // Layer labels
    ctx.font = `600 10.5px ${FONT_SANS}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillStyle = pal.accent;
    ctx.fillText('钉扎层 FM₁', fm1X + fm1W / 2, sy + 6);
    ctx.fillStyle = pal.amber;
    ctx.fillText('Cu 间隔', cuX + cuW / 2, sy + 6);
    ctx.fillStyle = pal.violet;
    ctx.fillText('自由层 FM₂', fm2X + fm2W / 2, sy + 6);

    // Big magnetization arrows inside FM1 (fixed UP) and FM2 (rotated by theta)
    const arrowLen = Math.min(34, sh * 0.2);
    const m1cx = fm1X + fm1W / 2;
    const m1cy = sy + sh * 0.5;
    drawArrow(ctx, m1cx, m1cy + arrowLen, m1cx, m1cy - arrowLen, pal.accent, 3, 10);

    const m2cx = fm2X + fm2W / 2;
    const m2cy = sy + sh * 0.5;
    const mx = Math.sin(thRad) * arrowLen;
    const my = -Math.cos(thRad) * arrowLen;
    drawArrow(ctx, m2cx - mx, m2cy - my, m2cx + mx, m2cy + my, pal.violet, 3, 10);

    // Flowing spin carriers
    for (const c of state.carriers) {
      const cx = sx + c.x * sw;
      const cy = sy + 24 + c.y * (sh - 34);
      const col = c.spin > 0 ? pal.emerald : pal.crimson;
      if (c.scatterFlash > 0.05) {
        ctx.beginPath();
        ctx.arc(cx, cy, 7 + c.scatterFlash * 6, 0, Math.PI * 2);
        ctx.strokeStyle = pal.amber;
        ctx.globalAlpha = c.scatterFlash * 0.7;
        ctx.lineWidth = 1.6;
        ctx.stroke();
        ctx.globalAlpha = 1;
      }
      ctx.beginPath();
      ctx.arc(cx, cy, 4.6, 0, Math.PI * 2);
      ctx.fillStyle = col;
      ctx.fill();
      const dir = c.spin > 0 ? -1 : 1;
      drawArrow(ctx, cx, cy - dir * 3.5, cx, cy + dir * 4.5, '#FFFFFF', 1.3, 3.8);
    }

    // Legend at bottom of left panel
    ctx.font = `600 10.5px ${FONT_SANS}`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = pal.emerald;
    ctx.fillText('● 自旋↑ (与FM₁同向)', leftX + 14, pad + panelH - 12);
    ctx.fillStyle = pal.crimson;
    ctx.fillText('● 自旋↓ (强散射通道)', leftX + leftW * 0.5, pad + panelH - 12);
    ctx.restore();

    // Right panel: R(theta)/R_P curve
    drawPanelFrame(ctx, rightX, pad, rightW, panelH, pal, '磁阻曲线 R(θ) / R_P', `R=${fmt(rRatio, 2)}R_P`);
    const px = rightX + 38;
    const py = pad + 34;
    const pw = Math.max(70, rightW - 52);
    const ph = Math.max(80, panelH - 72);
    const rMaxPlot = 1 + Math.max(1.0, state.mrMax * 1.15);

    const mapTh = (d) => px + (d / 180) * pw;
    const mapR = (r) => py + ph - ((r - 0.85) / (rMaxPlot - 0.85)) * ph;

    ctx.save();
    // Grid
    ctx.strokeStyle = pal.grid;
    ctx.lineWidth = 1;
    for (const d of [0, 45, 90, 135, 180]) {
      const gx = mapTh(d);
      ctx.beginPath();
      ctx.moveTo(gx, py);
      ctx.lineTo(gx, py + ph);
      ctx.stroke();
    }
    ctx.strokeStyle = pal.axis;
    ctx.beginPath();
    ctx.moveTo(px, py);
    ctx.lineTo(px, py + ph);
    ctx.lineTo(px + pw, py + ph);
    ctx.stroke();

    // R(theta) curve
    ctx.strokeStyle = pal.accent;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    for (let i = 0; i <= 90; i++) {
      const d = (180 * i) / 90;
      const rr = 1 + state.mrMax * Math.sin((d * Math.PI) / 360) ** 2;
      const cx = mapTh(d);
      const cy = mapR(rr);
      if (i === 0) ctx.moveTo(cx, cy);
      else ctx.lineTo(cx, cy);
    }
    ctx.stroke();

    // Operating dot
    const curX = mapTh(state.thetaDeg);
    const curY = mapR(rRatio);
    ctx.fillStyle = pal.crimsonSoft;
    ctx.beginPath();
    ctx.arc(curX, curY, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = pal.crimson;
    ctx.beginPath();
    ctx.arc(curX, curY, 4.5, 0, Math.PI * 2);
    ctx.fill();

    // Labels
    ctx.font = `500 10.5px ${FONT_MONO}`;
    ctx.fillStyle = pal.ink3;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    for (const d of [0, 90, 180]) {
      ctx.fillText(`${d}°`, mapTh(d), py + ph + 5);
    }
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    ctx.fillText('1.0', px - 6, mapR(1.0));
    ctx.fillText(fmt(1 + state.mrMax, 2), px - 6, mapR(1 + state.mrMax));

    const stateTag = state.thetaDeg < 25 ? '低阻导通 (0)' : state.thetaDeg > 155 ? '高阻关断 (1)' : '中间磁阻态';
    drawPill(ctx, stateTag, rightX + rightW / 2, pad + panelH - 14, {
      bg: state.thetaDeg > 120 ? pal.crimsonSoft : pal.emeraldSoft,
      border: state.thetaDeg > 120 ? pal.crimson : pal.emerald,
      color: state.thetaDeg > 120 ? pal.crimson : pal.emerald,
    });
    ctx.restore();

    const gmrNow = (rRatio - 1) * 100;
    const polCur = Math.cos(thRad / 2) ** 2 * 100;
    setShellMetrics(shell, [
      { label: '磁化夹角 θ', value: `${Math.round(state.thetaDeg)}°`, tone: 'accent' },
      { label: '相对电阻 R/R_P', value: fmt(rRatio, 3), tone: rRatio > 1.3 ? 'crimson' : 'emerald' },
      { label: '当前磁阻 ΔR/R_P', value: `+${fmt(gmrNow, 1)}%`, tone: 'amber' },
      { label: '自旋↑通道透射', value: `${fmt(polCur, 0)}%` },
    ]);
  }

  function draw() {
    const { ctx, width: W, height: H } = setupCanvasContext(shell.canvas);
    const pal = readThemePalette();
    ctx.fillStyle = pal.bg;
    ctx.fillRect(0, 0, W, H);
    if (state.mode === 'mott') drawMottView(ctx, W, H, pal);
    else drawGmrView(ctx, W, H, pal);
  }

  renderControls();
  let disposed = false;
  let rafId = 0;
  let lastTs = performance.now();

  function loop(ts) {
    if (disposed) return;
    const dt = clamp((ts - lastTs) / 1000, 0, 0.05);
    lastTs = ts;
    if (state.running) {
      state.time += dt;
      if (state.mode === 'mott') stepMott(dt);
      else stepGmr(dt);
      draw();
    }
    rafId = requestAnimationFrame(loop);
  }

  const unbind = bindThemeAndResize(containerEl, draw);
  draw();
  rafId = requestAnimationFrame(loop);

  return () => {
    disposed = true;
    cancelAnimationFrame(rafId);
    tabs.destroy();
    unbind();
  };
}

// ============================================================================
// LAB 2: feynman_path_qft — Feynman Path Integral & Stationary-Phase Cornu Spiral
// ============================================================================
function mountFeynmanPathQftLab(containerEl) {
  const shell = createLabShell(containerEl, {
    title: '实时仿真 · 费曼路径积分与驻相干涉',
    badge: 'PRT-02 · 量子场论 / 路径积分与康纽螺旋',
    formula:
      '\\mathcal{K}(x_b,t_b;x_a,t_a) = \\int \\mathcal{D}x(t)\\, e^{\\frac{i}{\\hbar} S[x(t)]},\\quad \\Delta S(\\eta) = \\frac{\\pi^2 m}{4T}\\eta^2',
    hint: '拖动有效普朗克标度 ħ_eff 观察经典极限的诞生：右侧复振幅矢量首尾相接构成康纽螺旋（Cornu Spiral），远离经典路径的高频相位相互抵消卷曲成螺眼，仅驻相管内路径相长干涉！',
  });

  const state = {
    hbar: 0.35,
    numPaths: 45,
    gravity: 1.2,
    running: true,
    sweep: 0,
  };

  shell.controlsEl.innerHTML = `
    <div class="af-sb-ctrl">
      <label>有效 ħ<sub>eff</sub></label>
      <input type="range" data-k="hbar" min="0.06" max="2.20" step="0.02" value="0.35" />
      <span class="af-sb-val" data-v="hbar">0.35</span>
    </div>
    <div class="af-sb-ctrl">
      <label>势场重力 g</label>
      <input type="range" data-k="gravity" min="0.0" max="2.4" step="0.1" value="1.2" />
      <span class="af-sb-val" data-v="gravity">1.2</span>
    </div>
    <div class="af-sb-ctrl">
      <label>试探路径数 N</label>
      <input type="range" data-k="numPaths" min="15" max="81" step="2" value="45" />
      <span class="af-sb-val" data-v="numPaths">45</span>
    </div>
    <div class="af-sb-presets">
      <button type="button" class="af-sb-btn" data-preset="classical">经典极限 (0.08)</button>
      <button type="button" class="af-sb-btn is-active" data-preset="semi">半经典驻相 (0.35)</button>
      <button type="button" class="af-sb-btn" data-preset="quantum">量子弥散 (1.80)</button>
      <button type="button" class="af-sb-btn" data-preset="free">自由粒子 g=0</button>
      <button type="button" class="af-sb-btn" data-action="toggle">暂停</button>
      <button type="button" class="af-sb-btn" data-action="reset">重置</button>
    </div>
  `;

  const hbarSlider = shell.controlsEl.querySelector('[data-k="hbar"]');
  const gSlider = shell.controlsEl.querySelector('[data-k="gravity"]');
  const nSlider = shell.controlsEl.querySelector('[data-k="numPaths"]');
  const hbarVal = shell.controlsEl.querySelector('[data-v="hbar"]');
  const gVal = shell.controlsEl.querySelector('[data-v="gravity"]');
  const nVal = shell.controlsEl.querySelector('[data-v="numPaths"]');
  const toggleBtn = shell.controlsEl.querySelector('[data-action="toggle"]');
  const resetBtn = shell.controlsEl.querySelector('[data-action="reset"]');
  const presetBtns = Array.from(shell.controlsEl.querySelectorAll('[data-preset]'));

  function syncUI() {
    hbarSlider.value = state.hbar.toFixed(2);
    hbarVal.textContent = state.hbar.toFixed(2);
    gSlider.value = state.gravity.toFixed(1);
    gVal.textContent = state.gravity.toFixed(1);
    nSlider.value = String(state.numPaths);
    nVal.textContent = String(state.numPaths);
    toggleBtn.textContent = state.running ? '暂停' : '继续';
  }

  function setPresetActive(name) {
    presetBtns.forEach((b) => b.classList.toggle('is-active', b.dataset.preset === name));
  }

  hbarSlider.addEventListener('input', () => {
    state.hbar = parseFloat(hbarSlider.value);
    hbarVal.textContent = state.hbar.toFixed(2);
    setPresetActive('');
    draw();
  });
  gSlider.addEventListener('input', () => {
    state.gravity = parseFloat(gSlider.value);
    gVal.textContent = state.gravity.toFixed(1);
    setPresetActive('');
    draw();
  });
  nSlider.addEventListener('input', () => {
    state.numPaths = parseInt(nSlider.value, 10);
    nVal.textContent = String(state.numPaths);
    draw();
  });

  presetBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const p = btn.dataset.preset;
      if (p === 'classical') state.hbar = 0.08;
      else if (p === 'semi') state.hbar = 0.35;
      else if (p === 'quantum') state.hbar = 1.80;
      else if (p === 'free') state.gravity = 0.0;
      setPresetActive(p);
      syncUI();
      draw();
    });
  });

  toggleBtn.addEventListener('click', () => {
    state.running = !state.running;
    toggleBtn.textContent = state.running ? '暂停' : '继续';
  });

  resetBtn.addEventListener('click', () => {
    state.hbar = 0.35;
    state.gravity = 1.2;
    state.numPaths = 45;
    state.running = true;
    setPresetActive('semi');
    syncUI();
    draw();
  });

  function draw() {
    const { ctx, width: W, height: H } = setupCanvasContext(shell.canvas);
    const pal = readThemePalette();
    ctx.fillStyle = pal.bg;
    ctx.fillRect(0, 0, W, H);

    const pad = 10;
    const gap = 10;
    const leftW = Math.round((W - pad * 2 - gap) * 0.53);
    const rightW = W - pad * 2 - gap - leftW;
    const leftX = pad;
    const rightX = pad + leftW + gap;
    const panelH = H - pad * 2;

    const N = state.numPaths;
    const etaMax = 1.05;
    // Action difference Delta S(eta) = (pi^2 / 4) * eta^2 (m=1, T=1)
    const kAction = (Math.PI * Math.PI) / 4; // ~2.4674
    // Stationary phase width where Delta S / hbar <= pi/2
    const etaStat = Math.sqrt((Math.PI * state.hbar) / (2 * kAction));
    const activeIdx = Math.floor(((Math.sin(state.sweep) + 1) * 0.5) * (N - 1));

    // Left Panel: Trial paths x_eta(t) = 0.5*g*t*(1-t) + eta*sin(pi*t)
    drawPanelFrame(
      ctx,
      leftX,
      pad,
      leftW,
      panelH,
      pal,
      '时空试探路径族 x(t) 与驻相管',
      `Δη_st=${fmt(Math.min(etaMax, etaStat), 2)}`
    );

    const px = leftX + 34;
    const py = pad + 32;
    const pw = Math.max(80, leftW - 50);
    const ph = Math.max(80, panelH - 58);

    const yMin = -1.25;
    const yMax = 1.55;
    const mapT = (t) => px + t * pw;
    const mapX = (x) => py + ph - ((x - yMin) / (yMax - yMin)) * ph;

    ctx.save();
    // Axes
    ctx.strokeStyle = pal.grid;
    ctx.lineWidth = 1;
    const yZero = mapX(0);
    ctx.beginPath();
    ctx.moveTo(px, yZero);
    ctx.lineTo(px + pw, yZero);
    ctx.stroke();

    // Shaded stationary-phase corridor around classical path
    const statClamped = Math.min(etaMax, etaStat);
    ctx.beginPath();
    for (let s = 0; s <= 40; s++) {
      const t = s / 40;
      const xTop = 0.5 * state.gravity * t * (1 - t) + statClamped * Math.sin(Math.PI * t);
      if (s === 0) ctx.moveTo(mapT(t), mapX(xTop));
      else ctx.lineTo(mapT(t), mapX(xTop));
    }
    for (let s = 40; s >= 0; s--) {
      const t = s / 40;
      const xBot = 0.5 * state.gravity * t * (1 - t) - statClamped * Math.sin(Math.PI * t);
      ctx.lineTo(mapT(t), mapX(xBot));
    }
    ctx.closePath();
    ctx.fillStyle = pal.emeraldSoft;
    ctx.fill();

    // Draw all N trial paths
    const phases = [];
    for (let i = 0; i < N; i++) {
      const u = N > 1 ? (2 * i) / (N - 1) - 1 : 0;
      const eta = u * etaMax;
      const dS = kAction * eta * eta;
      const phi = dS / state.hbar;
      phases.push({ eta, dS, phi });

      const inStationary = Math.abs(eta) <= etaStat;
      const isSweep = i === activeIdx;
      const cosA = Math.cos(phi);

      ctx.beginPath();
      for (let s = 0; s <= 36; s++) {
        const t = s / 36;
        const xx = 0.5 * state.gravity * t * (1 - t) + eta * Math.sin(Math.PI * t);
        const cx = mapT(t);
        const cy = mapX(xx);
        if (s === 0) ctx.moveTo(cx, cy);
        else ctx.lineTo(cx, cy);
      }

      if (isSweep) {
        ctx.strokeStyle = pal.amber;
        ctx.lineWidth = 2.0;
        ctx.globalAlpha = 0.95;
      } else if (inStationary) {
        ctx.strokeStyle = pal.emerald;
        ctx.lineWidth = 1.25;
        ctx.globalAlpha = 0.65;
      } else {
        ctx.strokeStyle = cosA >= 0 ? pal.accent : pal.crimson;
        ctx.lineWidth = 0.9;
        ctx.globalAlpha = 0.28;
      }
      ctx.stroke();
    }
    ctx.globalAlpha = 1;

    // Classical trajectory x_cl(t) bold
    ctx.strokeStyle = pal.ink;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    for (let s = 0; s <= 48; s++) {
      const t = s / 48;
      const xcl = 0.5 * state.gravity * t * (1 - t);
      if (s === 0) ctx.moveTo(mapT(t), mapX(xcl));
      else ctx.lineTo(mapT(t), mapX(xcl));
    }
    ctx.stroke();

    // Start & End nodes A, B
    for (const [label, tx] of [
      ['A(0,0)', 0],
      ['B(T,0)', 1],
    ]) {
      const cx = mapT(tx);
      const cy = mapX(0);
      ctx.beginPath();
      ctx.arc(cx, cy, 4.5, 0, Math.PI * 2);
      ctx.fillStyle = pal.accent;
      ctx.fill();
      ctx.font = `600 10.5px ${FONT_MONO}`;
      ctx.fillStyle = pal.ink;
      ctx.textAlign = tx === 0 ? 'left' : 'right';
      ctx.textBaseline = 'top';
      ctx.fillText(label, cx + (tx === 0 ? 4 : -4), cy + 8);
    }

    // Legend
    ctx.font = `600 10.5px ${FONT_SANS}`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'bottom';
    ctx.fillStyle = pal.ink;
    ctx.fillText('━ 经典驻相路径 δS=0', leftX + 12, pad + panelH - 8);
    ctx.fillStyle = pal.emerald;
    ctx.fillText('■ 驻相相长区', leftX + leftW - 96, pad + panelH - 8);
    ctx.restore();

    // Right Panel: Cornu Spiral tip-to-tail complex amplitude sum
    drawPanelFrame(ctx, rightX, pad, rightW, panelH, pal, '复振幅矢量和 · 康纽螺旋', 'Σ exp(iS/ħ)');

    // Compute phasor polygon centered around origin
    const pts = [{ x: 0, y: 0 }];
    let cx = 0;
    let cy = 0;
    for (let i = 0; i < N; i++) {
      const phi = phases[i].phi;
      cx += Math.cos(phi);
      cy += Math.sin(phi);
      pts.push({ x: cx, y: cy });
    }

    // Bounding box of spiral for auto-centering & scaling
    let minX = Infinity,
      maxX = -Infinity,
      minY = Infinity,
      maxY = -Infinity;
    for (const p of pts) {
      if (p.x < minX) minX = p.x;
      if (p.x > maxX) maxX = p.x;
      if (p.y < minY) minY = p.y;
      if (p.y > maxY) maxY = p.y;
    }
    const spanX = Math.max(2, maxX - minX);
    const spanY = Math.max(2, maxY - minY);
    const midX = (minX + maxX) * 0.5;
    const midY = (minY + maxY) * 0.5;

    const rPad = 24;
    const rBoxW = rightW - rPad * 2;
    const rBoxH = panelH - 64;
    const scale = Math.min(rBoxW / spanX, rBoxH / spanY) * 0.86;
    const ox = rightX + rightW * 0.5;
    const oy = pad + 32 + rBoxH * 0.5;

    const toSX = (vx) => ox + (vx - midX) * scale;
    const toSY = (vy) => oy - (vy - midY) * scale;

    ctx.save();
    // Subtle reference axes through centroid
    ctx.strokeStyle = pal.grid;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(rightX + 14, oy);
    ctx.lineTo(rightX + rightW - 14, oy);
    ctx.moveTo(ox, pad + 28);
    ctx.lineTo(ox, pad + panelH - 28);
    ctx.stroke();

    // Draw individual phasor segments
    for (let i = 0; i < N; i++) {
      const p0 = pts[i];
      const p1 = pts[i + 1];
      const inStat = Math.abs(phases[i].eta) <= etaStat;
      const isSweep = i === activeIdx;
      ctx.strokeStyle = isSweep ? pal.amber : inStat ? pal.emerald : pal.accent;
      ctx.lineWidth = isSweep ? 3.0 : inStat ? 2.2 : 1.3;
      ctx.globalAlpha = isSweep ? 1 : inStat ? 0.95 : 0.6;
      ctx.beginPath();
      ctx.moveTo(toSX(p0.x), toSY(p0.y));
      ctx.lineTo(toSX(p1.x), toSY(p1.y));
      ctx.stroke();
    }
    ctx.globalAlpha = 1;

    // Resultant propagator arrow from pts[0] to pts[N]
    const pStart = pts[0];
    const pEnd = pts[N];
    drawArrow(ctx, toSX(pStart.x), toSY(pStart.y), toSX(pEnd.x), toSY(pEnd.y), pal.crimson, 2.6, 9);

    // Axis labels
    ctx.font = `500 10.5px ${FONT_MONO}`;
    ctx.fillStyle = pal.ink3;
    ctx.textAlign = 'right';
    ctx.textBaseline = 'bottom';
    ctx.fillText('Re(K)', rightX + rightW - 14, oy - 3);
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText('Im(K)', ox + 5, pad + 30);

    const ampMag = Math.hypot(pEnd.x, pEnd.y);
    const coherence = ampMag / N;
    drawPill(ctx, `总振幅 |K| = ${fmt(ampMag, 2)}`, rightX + rightW / 2, pad + panelH - 14, {
      bg: pal.crimsonSoft,
      border: pal.crimson,
      color: pal.crimson,
    });
    ctx.restore();

    const maxPhaseTurns = (kAction * etaMax * etaMax) / (state.hbar * 2 * Math.PI);
    const regime = state.hbar < 0.16 ? '经典收束态' : state.hbar < 0.75 ? '半经典驻相' : '强量子弥散';
    setShellMetrics(shell, [
      { label: '有效 ħ_eff', value: fmt(state.hbar, 2), tone: 'accent' },
      { label: '驻相管宽 Δη', value: fmt(Math.min(etaMax, etaStat), 2), tone: 'emerald' },
      { label: '边缘相位卷绕', value: `${fmt(maxPhaseTurns, 2)} 圈`, tone: 'amber' },
      { label: '相干比 |K|/N', value: `${fmt(coherence * 100, 1)}% (${regime})`, tone: 'crimson' },
    ]);
  }

  let disposed = false;
  let rafId = 0;
  let lastTs = performance.now();
  function loop(ts) {
    if (disposed) return;
    const dt = clamp((ts - lastTs) / 1000, 0, 0.05);
    lastTs = ts;
    if (state.running) {
      state.sweep += dt * 1.1;
      draw();
    }
    rafId = requestAnimationFrame(loop);
  }

  const unbind = bindThemeAndResize(containerEl, draw);
  draw();
  rafId = requestAnimationFrame(loop);

  return () => {
    disposed = true;
    cancelAnimationFrame(rafId);
    unbind();
  };
}

// ============================================================================
// LAB 3: higgs_mexican_hat — Higgs Mechanism & 3D Mexican Hat Potential
// ============================================================================
function mountHiggsMexicanHatLab(containerEl) {
  const shell = createLabShell(containerEl, {
    title: '实时仿真 · 希格斯机制与墨西哥草帽势',
    badge: 'PRT-03 · 自发对称破缺 / 戈德斯通定理',
    formula:
      'V(\\Phi) = -\\mu^2|\\Phi|^2 + \\lambda|\\Phi|^4,\\quad v = \\sqrt{\\frac{\\mu^2}{2\\lambda}},\\quad m_H = \\sqrt{2}\\,\\mu,\\; m_G = 0',
    hint: '拖动质量参数 μ² 从对称相 (μ²<0 单谷) 跨入破缺相 (μ²>0 墨西哥草帽圆谷)：点击按钮分别激发沿径向爬坡的有质量希格斯模，或沿平底圆谷无阻力滑行的无质量戈德斯通模。可在左图横向拖动旋转 3D 视角。',
    dragTip: '左图拖动可旋转 3D 视角',
  });

  const state = {
    mu2: 1.6,
    lambda: 0.8,
    damping: 0.04,
    yaw: 0.62,
    pitch: 0.56,
    running: true,
    // Field coordinates (phi1, phi2) and velocities
    p1: 1.0,
    p2: 0.0,
    v1: 0.0,
    v2: 0.9,
    modeTag: '角向戈德斯通模 (m_G = 0)',
    trail: [],
    rHist: [],
    thHist: [],
  };

  function getVev() {
    return state.mu2 > 0 ? Math.sqrt(state.mu2 / (2 * state.lambda)) : 0;
  }

  function potV(r) {
    return -state.mu2 * r * r + state.lambda * r * r * r * r;
  }

  function placeAtVacuum() {
    const v = getVev();
    state.p1 = v > 0.05 ? v : 0.35;
    state.p2 = 0;
    state.v1 = 0;
    state.v2 = 0;
    state.trail = [];
    state.rHist = [];
    state.thHist = [];
  }

  function exciteHiggs() {
    const v = getVev();
    const ang = Math.atan2(state.p2, state.p1);
    const rNow = Math.max(0.15, v);
    state.p1 = (rNow + 0.42) * Math.cos(ang);
    state.p2 = (rNow + 0.42) * Math.sin(ang);
    state.v1 = 0.75 * Math.cos(ang);
    state.v2 = 0.75 * Math.sin(ang);
    state.modeTag = state.mu2 > 0 ? '径向希格斯模 (m_H > 0)' : '对称相径向振荡';
    state.trail = [];
    state.running = true;
    syncUI();
  }

  function exciteGoldstone() {
    if (state.mu2 <= 0.15) {
      state.mu2 = 1.6;
    }
    const v = getVev();
    const ang = Math.atan2(state.p2, state.p1);
    state.p1 = v * Math.cos(ang);
    state.p2 = v * Math.sin(ang);
    // Pure azimuthal kick tangent to vacuum circle
    const speed = 1.65;
    state.v1 = -speed * Math.sin(ang);
    state.v2 = speed * Math.cos(ang);
    state.modeTag = '角向戈德斯通模 (m_G = 0)';
    state.trail = [];
    state.running = true;
    syncUI();
  }

  shell.controlsEl.innerHTML = `
    <div class="af-sb-ctrl">
      <label>质量参数 μ²</label>
      <input type="range" data-k="mu2" min="-1.80" max="2.40" step="0.05" value="1.60" />
      <span class="af-sb-val" data-v="mu2">+1.60</span>
    </div>
    <div class="af-sb-ctrl">
      <label>自耦合 λ</label>
      <input type="range" data-k="lambda" min="0.40" max="1.80" step="0.05" value="0.80" />
      <span class="af-sb-val" data-v="lambda">0.80</span>
    </div>
    <div class="af-sb-ctrl">
      <label>阻尼 γ</label>
      <input type="range" data-k="damping" min="0.00" max="0.30" step="0.01" value="0.04" />
      <span class="af-sb-val" data-v="damping">0.04</span>
    </div>
    <div class="af-sb-presets">
      <button type="button" class="af-sb-btn" data-action="higgs">激发径向希格斯模</button>
      <button type="button" class="af-sb-btn is-active" data-action="goldstone">激发角向戈德斯通模</button>
      <button type="button" class="af-sb-btn" data-preset="sym">对称相 (μ²&lt;0)</button>
      <button type="button" class="af-sb-btn" data-preset="broken">破缺相 (μ²&gt;0)</button>
      <button type="button" class="af-sb-btn" data-action="toggle">暂停</button>
      <button type="button" class="af-sb-btn" data-action="reset">重置</button>
    </div>
  `;

  const mu2Slider = shell.controlsEl.querySelector('[data-k="mu2"]');
  const lamSlider = shell.controlsEl.querySelector('[data-k="lambda"]');
  const dampSlider = shell.controlsEl.querySelector('[data-k="damping"]');
  const mu2Val = shell.controlsEl.querySelector('[data-v="mu2"]');
  const lamVal = shell.controlsEl.querySelector('[data-v="lambda"]');
  const dampVal = shell.controlsEl.querySelector('[data-v="damping"]');
  const higgsBtn = shell.controlsEl.querySelector('[data-action="higgs"]');
  const goldBtn = shell.controlsEl.querySelector('[data-action="goldstone"]');
  const toggleBtn = shell.controlsEl.querySelector('[data-action="toggle"]');
  const resetBtn = shell.controlsEl.querySelector('[data-action="reset"]');

  function syncUI() {
    mu2Slider.value = state.mu2.toFixed(2);
    mu2Val.textContent = (state.mu2 >= 0 ? '+' : '') + state.mu2.toFixed(2);
    lamSlider.value = state.lambda.toFixed(2);
    lamVal.textContent = state.lambda.toFixed(2);
    dampSlider.value = state.damping.toFixed(2);
    dampVal.textContent = state.damping.toFixed(2);
    toggleBtn.textContent = state.running ? '暂停' : '继续';
    higgsBtn.classList.toggle('is-active', state.modeTag.includes('希格斯'));
    goldBtn.classList.toggle('is-active', state.modeTag.includes('戈德斯通'));
  }

  mu2Slider.addEventListener('input', () => {
    state.mu2 = parseFloat(mu2Slider.value);
    state.modeTag = state.mu2 > 0 ? '破缺相自发演化' : '对称相单谷振荡';
    syncUI();
    draw();
  });
  lamSlider.addEventListener('input', () => {
    state.lambda = parseFloat(lamSlider.value);
    syncUI();
    draw();
  });
  dampSlider.addEventListener('input', () => {
    state.damping = parseFloat(dampSlider.value);
    syncUI();
  });

  higgsBtn.addEventListener('click', () => {
    exciteHiggs();
    draw();
  });
  goldBtn.addEventListener('click', () => {
    exciteGoldstone();
    draw();
  });

  shell.controlsEl.querySelectorAll('[data-preset]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (btn.dataset.preset === 'sym') {
        state.mu2 = -1.2;
        state.p1 = 0.72;
        state.p2 = 0.1;
        state.v1 = 0;
        state.v2 = 0.35;
        state.modeTag = '对称相单谷 (⟨Φ⟩=0)';
      } else {
        state.mu2 = 1.6;
        state.lambda = 0.8;
        state.p1 = 0.12;
        state.p2 = 0.08;
        state.v1 = 0.35;
        state.v2 = 0.25;
        state.modeTag = '对称破缺滚落圆谷';
      }
      state.trail = [];
      syncUI();
      draw();
    });
  });

  toggleBtn.addEventListener('click', () => {
    state.running = !state.running;
    toggleBtn.textContent = state.running ? '暂停' : '继续';
  });
  resetBtn.addEventListener('click', () => {
    state.mu2 = 1.6;
    state.lambda = 0.8;
    state.damping = 0.04;
    state.yaw = 0.62;
    state.running = true;
    placeAtVacuum();
    exciteGoldstone();
    draw();
  });

  // Pointer drag on canvas to rotate 3D camera yaw
  let dragging = false;
  let lastX = 0;
  function onDown(e) {
    dragging = true;
    lastX = e.clientX;
    shell.canvas.setPointerCapture?.(e.pointerId);
  }
  function onMove(e) {
    if (!dragging) return;
    const dx = e.clientX - lastX;
    lastX = e.clientX;
    state.yaw += dx * 0.008;
    draw();
  }
  function onUp() {
    dragging = false;
  }
  shell.canvas.addEventListener('pointerdown', onDown);
  shell.canvas.addEventListener('pointermove', onMove);
  shell.canvas.addEventListener('pointerup', onUp);
  shell.canvas.addEventListener('pointercancel', onUp);

  function stepField(dt) {
    const sub = 6;
    const h = dt / sub;
    for (let s = 0; s < sub; s++) {
      const r2 = state.p1 * state.p1 + state.p2 * state.p2;
      // -dV/dphi_i = (2 mu^2 - 4 lambda r^2) phi_i
      const coeff = 2 * state.mu2 - 4 * state.lambda * r2;
      const a1 = coeff * state.p1 - state.damping * state.v1;
      const a2 = coeff * state.p2 - state.damping * state.v2;
      state.v1 += a1 * h;
      state.v2 += a2 * h;
      state.p1 += state.v1 * h;
      state.p2 += state.v2 * h;
      // Keep inside visual domain
      const rr = Math.hypot(state.p1, state.p2);
      if (rr > 2.2) {
        const sc = 2.2 / rr;
        state.p1 *= sc;
        state.p2 *= sc;
        state.v1 *= -0.5;
        state.v2 *= -0.5;
      }
    }
    const r = Math.hypot(state.p1, state.p2);
    const vNow = potV(r);
    state.trail.push({ p1: state.p1, p2: state.p2, v: vNow });
    if (state.trail.length > 90) state.trail.shift();

    state.rHist.push(r);
    state.thHist.push(Math.atan2(state.p2, state.p1));
    if (state.rHist.length > 120) {
      state.rHist.shift();
      state.thHist.shift();
    }
  }

  function draw() {
    const { ctx, width: W, height: H } = setupCanvasContext(shell.canvas);
    const pal = readThemePalette();
    ctx.fillStyle = pal.bg;
    ctx.fillRect(0, 0, W, H);

    const pad = 10;
    const gap = 10;
    const leftW = Math.round((W - pad * 2 - gap) * 0.60);
    const rightW = W - pad * 2 - gap - leftW;
    const leftX = pad;
    const rightX = pad + leftW + gap;
    const panelH = H - pad * 2;

    const vev = getVev();
    const vMin = potV(vev);
    const rMax = 1.65;

    // Left panel: 3D Projected Mexican Hat Surface
    drawPanelFrame(
      ctx,
      leftX,
      pad,
      leftW,
      panelH,
      pal,
      '3D 复标量场势能面 V(Φ₁, Φ₂)',
      state.mu2 > 0 ? `v=${fmt(vev, 2)}` : '对称相 v=0'
    );

    const cx3 = leftX + leftW * 0.5;
    const cy3 = pad + panelH * 0.56;
    const scaleXY = Math.min(leftW, panelH) * 0.255;
    const scaleZ = Math.min(leftW, panelH) * 0.14;
    const cosY = Math.cos(state.yaw);
    const sinY = Math.sin(state.yaw);
    const cosP = Math.cos(state.pitch);
    const sinP = Math.sin(state.pitch);

    function project(x, y, z) {
      // Shift z relative to zero-ish center so surface stays centered
      const zVis = clamp((z - vMin) * 0.52 - 0.65, -1.2, 2.2);
      const rx = x * cosY - y * sinY;
      const ry = x * sinY + y * cosY;
      const sy = ry * sinP - zVis * cosP;
      const depth = ry * cosP + zVis * sinP;
      return {
        sx: cx3 + rx * scaleXY,
        sy: cy3 + sy * scaleXY * 0.85,
        depth,
      };
    }

    ctx.save();
    // Draw radial spokes first (back-ish wireframe)
    const nSpokes = 16;
    const nRings = 14;
    ctx.lineWidth = 1;
    for (let j = 0; j < nSpokes; j++) {
      const ang = (2 * Math.PI * j) / nSpokes;
      ctx.beginPath();
      for (let i = 0; i <= nRings; i++) {
        const r = (rMax * i) / nRings;
        const p = project(r * Math.cos(ang), r * Math.sin(ang), potV(r));
        if (i === 0) ctx.moveTo(p.sx, p.sy);
        else ctx.lineTo(p.sx, p.sy);
      }
      ctx.strokeStyle = pal.isDark ? 'rgba(148,163,184,0.16)' : 'rgba(20,20,22,0.12)';
      ctx.stroke();
    }

    // Draw concentric rings colored by potential height
    for (let i = 1; i <= nRings; i++) {
      const r = (rMax * i) / nRings;
      const z = potV(r);
      const nearVev = state.mu2 > 0 && Math.abs(r - vev) < rMax / nRings;
      ctx.beginPath();
      const segs = 48;
      for (let s = 0; s <= segs; s++) {
        const ang = (2 * Math.PI * s) / segs;
        const p = project(r * Math.cos(ang), r * Math.sin(ang), z);
        if (s === 0) ctx.moveTo(p.sx, p.sy);
        else ctx.lineTo(p.sx, p.sy);
      }
      if (nearVev) {
        ctx.strokeStyle = pal.emerald;
        ctx.lineWidth = 2.0;
      } else {
        const alpha = 0.2 + 0.35 * (i / nRings);
        ctx.strokeStyle = pal.isDark ? `rgba(56,189,248,${alpha})` : `rgba(14,116,144,${alpha})`;
        ctx.lineWidth = 1.1;
      }
      ctx.stroke();
    }

    // Exact vacuum circle highlight when broken
    if (state.mu2 > 0.02 && vev <= rMax) {
      ctx.beginPath();
      for (let s = 0; s <= 64; s++) {
        const ang = (2 * Math.PI * s) / 64;
        const p = project(vev * Math.cos(ang), vev * Math.sin(ang), vMin);
        if (s === 0) ctx.moveTo(p.sx, p.sy);
        else ctx.lineTo(p.sx, p.sy);
      }
      ctx.strokeStyle = pal.emerald;
      ctx.lineWidth = 2.4;
      ctx.stroke();
    }

    // Center symmetry axis (Phi=0)
    const pBot = project(0, 0, Math.min(vMin - 0.3, -0.4));
    const pTop = project(0, 0, potV(0) + 0.85);
    ctx.strokeStyle = pal.axis;
    ctx.setLineDash([3, 3]);
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(pBot.sx, pBot.sy);
    ctx.lineTo(pTop.sx, pTop.sy);
    ctx.stroke();
    ctx.setLineDash([]);

    // Field marble trail
    if (state.trail.length > 1) {
      for (let i = 1; i < state.trail.length; i++) {
        const a = state.trail[i - 1];
        const b = state.trail[i];
        const pa = project(a.p1, a.p2, a.v);
        const pb = project(b.p1, b.p2, b.v);
        ctx.strokeStyle = state.modeTag.includes('希格斯') ? pal.crimson : pal.amber;
        ctx.globalAlpha = (i / state.trail.length) * 0.85;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(pa.sx, pa.sy);
        ctx.lineTo(pb.sx, pb.sy);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }

    // Field marble itself
    const rNow = Math.hypot(state.p1, state.p2);
    const pNow = project(state.p1, state.p2, potV(rNow));
    ctx.fillStyle = pal.crimsonSoft;
    ctx.beginPath();
    ctx.arc(pNow.sx, pNow.sy, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = pal.crimson;
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(pNow.sx, pNow.sy, 5.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Mode pill at bottom-left
    drawPill(ctx, state.modeTag, leftX + leftW * 0.5, pad + panelH - 15, {
      bg: state.modeTag.includes('戈德斯通') ? pal.emeraldSoft : pal.crimsonSoft,
      border: state.modeTag.includes('戈德斯通') ? pal.emerald : pal.crimson,
      color: state.modeTag.includes('戈德斯通') ? pal.emerald : pal.crimson,
    });
    ctx.restore();

    // Right panel split into Top (1D Radial Slice V(phi)) and Bottom (Radial/Angular Dynamics)
    const topH = Math.round((panelH - gap) * 0.54);
    const botH = panelH - gap - topH;
    const botY = pad + topH + gap;

    // Right-Top: 1D Cross Section V(phi1, 0)
    drawPanelFrame(ctx, rightX, pad, rightW, topH, pal, '径向剖面 V(Φ₁)', 'Φ₂=0');
    const px1 = rightX + 30;
    const py1 = pad + 28;
    const pw1 = Math.max(60, rightW - 42);
    const ph1 = Math.max(48, topH - 44);
    const vPlotLo = Math.min(-1.6, vMin - 0.35);
    const vPlotHi = 2.4;
    const mapPhi = (x) => px1 + ((x + rMax) / (2 * rMax)) * pw1;
    const mapV = (v) => py1 + ph1 - clamp((v - vPlotLo) / (vPlotHi - vPlotLo), 0, 1) * ph1;

    ctx.save();
    ctx.strokeStyle = pal.grid;
    ctx.lineWidth = 1;
    const y0 = mapV(0);
    ctx.beginPath();
    ctx.moveTo(px1, y0);
    ctx.lineTo(px1 + pw1, y0);
    ctx.stroke();

    ctx.strokeStyle = pal.axis;
    ctx.beginPath();
    ctx.moveTo(mapPhi(0), py1);
    ctx.lineTo(mapPhi(0), py1 + ph1);
    ctx.stroke();

    // Potential curve
    ctx.strokeStyle = pal.accent;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    for (let i = 0; i <= 100; i++) {
      const x = -rMax + (2 * rMax * i) / 100;
      const v = potV(Math.abs(x));
      const sx = mapPhi(x);
      const sy = mapV(v);
      if (i === 0) ctx.moveTo(sx, sy);
      else ctx.lineTo(sx, sy);
    }
    ctx.stroke();

    // Vacuum markers +-v
    if (vev > 0.02 && vev < rMax) {
      for (const sgn of [-1, 1]) {
        ctx.fillStyle = pal.emerald;
        ctx.beginPath();
        ctx.arc(mapPhi(sgn * vev), mapV(vMin), 3.6, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.font = `600 10.5px ${FONT_MONO}`;
      ctx.fillStyle = pal.emerald;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      ctx.fillText('±v', mapPhi(vev), Math.min(py1 + ph1 - 12, mapV(vMin) + 5));
    }

    // Current radial projection dot
    const rSigned = state.p1 >= 0 ? rNow : -rNow;
    ctx.fillStyle = pal.crimson;
    ctx.beginPath();
    ctx.arc(mapPhi(clamp(rSigned, -rMax, rMax)), mapV(potV(rNow)), 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Right-Bottom: Live radial Higgs oscillation r(t) - v vs Goldstone phase
    drawPanelFrame(ctx, rightX, botY, rightW, botH, pal, '模动力学 |Φ(t)| 与相角 θ(t)', '');
    const px2 = rightX + 30;
    const py2 = botY + 26;
    const pw2 = Math.max(60, rightW - 42);
    const ph2 = Math.max(40, botH - 38);

    ctx.save();
    ctx.strokeStyle = pal.axis;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(px2, py2);
    ctx.lineTo(px2, py2 + ph2);
    ctx.lineTo(px2 + pw2, py2 + ph2);
    ctx.stroke();

    // Dashed vev baseline
    const yVev = py2 + ph2 - clamp(vev / 2.0, 0, 1) * ph2;
    ctx.strokeStyle = pal.emerald;
    ctx.setLineDash([3, 3]);
    ctx.beginPath();
    ctx.moveTo(px2, yVev);
    ctx.lineTo(px2 + pw2, yVev);
    ctx.stroke();
    ctx.setLineDash([]);

    const len = state.rHist.length;
    if (len > 1) {
      // |Phi(t)| curve
      ctx.strokeStyle = pal.crimson;
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let i = 0; i < len; i++) {
        const sx = px2 + (pw2 * i) / (len - 1);
        const sy = py2 + ph2 - clamp(state.rHist[i] / 2.0, 0, 1) * ph2;
        if (i === 0) ctx.moveTo(sx, sy);
        else ctx.lineTo(sx, sy);
      }
      ctx.stroke();

      // cos(theta(t)) curve showing Goldstone rotation
      ctx.strokeStyle = pal.amber;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      for (let i = 0; i < len; i++) {
        const sx = px2 + (pw2 * i) / (len - 1);
        const sy = py2 + ph2 * (0.5 - 0.42 * Math.cos(state.thHist[i]));
        if (i === 0) ctx.moveTo(sx, sy);
        else ctx.lineTo(sx, sy);
      }
      ctx.stroke();
    }

    ctx.font = `600 10.5px ${FONT_MONO}`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillStyle = pal.crimson;
    ctx.fillText('— |Φ| (希格斯)', px2 + 5, py2 + 2);
    ctx.fillStyle = pal.amber;
    ctx.fillText('— cosθ (戈德斯通)', px2 + Math.min(102, pw2 * 0.48), py2 + 2);
    ctx.restore();

    const mH = state.mu2 > 0 ? Math.sqrt(4 * state.mu2) : Math.sqrt(2 * Math.abs(state.mu2));
    const mG = state.mu2 > 0 ? 0 : Math.sqrt(2 * Math.abs(state.mu2));
    const phaseName = state.mu2 > 0.02 ? '破缺相 (SSB)' : state.mu2 < -0.02 ? '对称相' : '二阶临界点';
    setShellMetrics(shell, [
      { label: '相态', value: phaseName, tone: state.mu2 > 0 ? 'emerald' : 'accent' },
      { label: '真空期望值 v', value: fmt(vev, 3), tone: 'emerald' },
      { label: '希格斯质量 m_H', value: fmt(mH, 2), tone: 'crimson' },
      { label: '戈德斯通质量 m_G', value: fmt(mG, 2), tone: mG === 0 ? 'amber' : '' },
      { label: '当前场幅 |Φ|', value: fmt(rNow, 3) },
    ]);
  }

  let disposed = false;
  let rafId = 0;
  let lastTs = performance.now();
  function loop(ts) {
    if (disposed) return;
    const dt = clamp((ts - lastTs) / 1000, 0, 0.04);
    lastTs = ts;
    if (state.running) {
      stepField(dt);
      draw();
    }
    rafId = requestAnimationFrame(loop);
  }

  const unbind = bindThemeAndResize(containerEl, draw);
  syncUI();
  draw();
  rafId = requestAnimationFrame(loop);

  return () => {
    disposed = true;
    cancelAnimationFrame(rafId);
    shell.canvas.removeEventListener('pointerdown', onDown);
    shell.canvas.removeEventListener('pointermove', onMove);
    shell.canvas.removeEventListener('pointerup', onUp);
    shell.canvas.removeEventListener('pointercancel', onUp);
    unbind();
  };
}

// ============================================================================
// LAB 4: wu_parity_neutrino — Wu Co-60 Parity Violation & 3-Flavor Neutrino Oscillation
// ============================================================================
function mountWuParityNeutrinoLab(containerEl) {
  const shell = createLabShell(containerEl, {
    title: '实时仿真 · 宇称破缺与三代中微子振荡',
    badge: 'PRT-04 · 弱相互作用 / PMNS 矩阵',
    formula:
      'W(\\theta) = 1 + A P\\frac{v}{c}\\cos\\theta\\; (A=-1),\\quad P(\\nu_\\mu\\to\\nu_\\beta) = \\left|\\sum_{k=1}^3 U_{\\beta k} U_{\\mu k}^* e^{-i\\frac{\\Delta m_{k1}^2 L}{2E}}\\right|^2',
    hint: '吴健雄 ⁶⁰Co 实验证明弱相互作用最大宇称破缺：真实世界 β⁻ 电子逆核自旋方向发射，而镜面像中电流反向导致核自旋翻转但电子仍同向发射——镜像过程在自然界并不发生。',
  });

  const rand = mulberry32(20260404);
  const state = {
    mode: 'wu', // 'wu' | 'neutrino'
    bDir: 1, // +1 = B & J UP, -1 = B & J DOWN
    tempK: 0.012,
    running: true,
    time: 0,
    electrons: [],
    nUp: 0,
    nDown: 0,
    // Neutrino parameters
    th23Deg: 45.0,
    th13Deg: 8.6,
    energyGeV: 1.5,
    baselineKm: 295,
  };

  function getPolarization() {
    // Co-60 nuclear polarization P ~ tanh(0.018 / T)
    return Math.tanh(0.018 / Math.max(0.004, state.tempK));
  }

  function resetWuCounts() {
    state.electrons = [];
    state.nUp = 0;
    state.nDown = 0;
  }

  function spawnBetaElectron() {
    const P = getPolarization();
    const beta = 0.72; // v/c for Co-60 beta-
    // W(cos theta) = 1 - P*beta*cos(theta) where theta is angle from nuclear spin J (along bDir)
    // Rejection sampling for cos(theta_J) in [-1, 1]
    let cosThJ = 0;
    for (let k = 0; k < 12; k++) {
      const c = rand() * 2 - 1;
      const w = 1 - P * beta * c;
      if (rand() * 2 < w) {
        cosThJ = c;
        break;
      }
    }
    // World vertical component (+1 = UP, -1 = DOWN)
    const dirY = cosThJ * state.bDir;
    const sinTh = Math.sqrt(Math.max(0.02, 1 - cosThJ * cosThJ));
    const dirX = (rand() < 0.5 ? -1 : 1) * sinTh * (0.25 + 0.55 * rand());
    const norm = Math.hypot(dirX, dirY) || 1;
    state.electrons.push({
      x: (rand() - 0.5) * 0.04,
      y: (rand() - 0.5) * 0.04,
      vx: (dirX / norm) * 0.52,
      vy: (dirY / norm) * 0.52, // +vy means UP in normalized coords
      counted: false,
      age: 0,
    });
  }

  // Exact 3-flavor vacuum oscillation probability for nu_mu -> (nu_e, nu_mu, nu_tau)
  function evalNeutrinoProbs(lOverE, th23Deg, th13Deg) {
    const th12 = (33.44 * Math.PI) / 180;
    const th23 = (th23Deg * Math.PI) / 180;
    const th13 = (th13Deg * Math.PI) / 180;
    const dcp = -Math.PI / 2;

    const c12 = Math.cos(th12),
      s12 = Math.sin(th12);
    const c23 = Math.cos(th23),
      s23 = Math.sin(th23);
    const c13 = Math.cos(th13),
      s13 = Math.sin(th13);
    const cd = Math.cos(dcp),
      sd = Math.sin(dcp);

    // PMNS rows [e, mu, tau] x cols [1, 2, 3], each entry {re, im}
    const U = [
      [
        { re: c12 * c13, im: 0 },
        { re: s12 * c13, im: 0 },
        { re: s13 * cd, im: -s13 * sd },
      ],
      [
        { re: -s12 * c23 - c12 * s23 * s13 * cd, im: -c12 * s23 * s13 * sd },
        { re: c12 * c23 - s12 * s23 * s13 * cd, im: -s12 * s23 * s13 * sd },
        { re: s23 * c13, im: 0 },
      ],
      [
        { re: s12 * s23 - c12 * c23 * s13 * cd, im: -c12 * c23 * s13 * sd },
        { re: -c12 * s23 - s12 * c23 * s13 * cd, im: -s12 * c23 * s13 * sd },
        { re: c23 * c13, im: 0 },
      ],
    ];

    const dm21 = 7.42e-5; // eV^2
    const dm31 = 2.515e-3; // eV^2
    const phases = [0, -2.5338 * dm21 * lOverE, -2.5338 * dm31 * lOverE];

    const probs = [0, 0, 0];
    for (let beta = 0; beta < 3; beta++) {
      let sumRe = 0;
      let sumIm = 0;
      for (let k = 0; k < 3; k++) {
        const uBk = U[beta][k];
        const uMk = U[1][k]; // initial nu_mu
        // uBk * conj(uMk)
        const pr = uBk.re * uMk.re + uBk.im * uMk.im;
        const pi = uBk.im * uMk.re - uBk.re * uMk.im;
        const cp = Math.cos(phases[k]);
        const sp = Math.sin(phases[k]);
        sumRe += pr * cp - pi * sp;
        sumIm += pr * sp + pi * cp;
      }
      probs[beta] = sumRe * sumRe + sumIm * sumIm;
    }
    return { pe: probs[0], pmu: probs[1], ptau: probs[2] };
  }

  function renderControls() {
    if (state.mode === 'wu') {
      shell.controlsEl.innerHTML = `
        <div class="af-sb-ctrl">
          <label>极化温度 T</label>
          <input type="range" data-k="tempK" min="0.008" max="0.180" step="0.004" value="${state.tempK.toFixed(3)}" />
          <span class="af-sb-val" data-v="tempK">${(state.tempK * 1000).toFixed(0)} mK</span>
        </div>
        <div class="af-sb-presets">
          <button type="button" class="af-sb-btn is-active" data-action="flipB">反转磁场 B (${state.bDir > 0 ? '当前 ↑' : '当前 ↓'})</button>
          <button type="button" class="af-sb-btn" data-preset="cold">低温强极化 10 mK</button>
          <button type="button" class="af-sb-btn" data-preset="warm">退极化 150 mK</button>
          <button type="button" class="af-sb-btn" data-action="toggle">${state.running ? '暂停' : '继续'}</button>
          <button type="button" class="af-sb-btn" data-action="clear">清零计数</button>
        </div>
      `;
      shell.setFormula(
        '{}^{60}\\mathrm{Co} \\to {}^{60}\\mathrm{Ni}^* + e^- + \\bar{\\nu}_e,\\quad W(\\theta) = 1 - P\\frac{v}{c}\\cos\\theta\\; (\\vec{J}\\cdot\\vec{p}_e < 0)'
      );
      shell.setHint(
        '注意左右对比：镜面反射使水平线圈电流反转，从而轴矢量核自旋 J 反向，但竖直发射的 β⁻ 动量 p 不反向！镜中“同向发射”从未在自然界出现，点击「反转磁场 B」即可直接验证。'
      );
    } else {
      shell.controlsEl.innerHTML = `
        <div class="af-sb-ctrl">
          <label>混合角 θ<sub>23</sub></label>
          <input type="range" data-k="th23Deg" min="25" max="65" step="0.5" value="${state.th23Deg.toFixed(1)}" />
          <span class="af-sb-val" data-v="th23Deg">${state.th23Deg.toFixed(1)}°</span>
        </div>
        <div class="af-sb-ctrl">
          <label>反应堆角 θ<sub>13</sub></label>
          <input type="range" data-k="th13Deg" min="0" max="22" step="0.2" value="${state.th13Deg.toFixed(1)}" />
          <span class="af-sb-val" data-v="th13Deg">${state.th13Deg.toFixed(1)}°</span>
        </div>
        <div class="af-sb-ctrl">
          <label>能标 E<sub>ν</sub></label>
          <input type="range" data-k="energyGeV" min="0.4" max="4.0" step="0.1" value="${state.energyGeV.toFixed(1)}" />
          <span class="af-sb-val" data-v="energyGeV">${state.energyGeV.toFixed(1)} GeV</span>
        </div>
        <div class="af-sb-ctrl">
          <label>基线 L</label>
          <input type="range" data-k="baselineKm" min="50" max="1500" step="10" value="${Math.round(state.baselineKm)}" />
          <span class="af-sb-val" data-v="baselineKm">${Math.round(state.baselineKm)} km</span>
        </div>
        <div class="af-sb-presets">
          <button type="button" class="af-sb-btn" data-preset="t2k">T2K (295km/0.6GeV)</button>
          <button type="button" class="af-sb-btn" data-preset="dune">DUNE (1300km/2.5GeV)</button>
          <button type="button" class="af-sb-btn" data-preset="zero13">θ₁₃ = 0°</button>
          <button type="button" class="af-sb-btn" data-action="toggle">${state.running ? '暂停' : '继续'}</button>
        </div>
      `;
      shell.setFormula(
        'P(\\nu_\\mu\\to\\nu_\\beta) = \\left|\\sum_{k=1}^3 U_{\\beta k} U_{\\mu k}^* \\exp\\!\\left(-i\\,2.534\\,\\frac{\\Delta m_{k1}^2 L}{E}\\right)\\right|^2'
      );
      shell.setHint(
        'μ 子中微子束流随 L/E 在三种味道间周期性相干振荡：θ₂₃≈45° 主导 ν_μ↔ν_τ 极大消失，大亚湾测得的非零 θ₁₃≈8.6° 则打开了 ν_μ→ν_e 出现通道与 CP 破缺之窗。'
      );
    }
    bindControls();
  }

  function bindControls() {
    shell.controlsEl.querySelectorAll('input[type="range"]').forEach((inp) => {
      inp.addEventListener('input', () => {
        const k = inp.dataset.k;
        state[k] = parseFloat(inp.value);
        const out = shell.controlsEl.querySelector(`[data-v="${k}"]`);
        if (out) {
          if (k === 'tempK') out.textContent = `${(state.tempK * 1000).toFixed(0)} mK`;
          else if (k === 'energyGeV') out.textContent = `${state.energyGeV.toFixed(1)} GeV`;
          else if (k === 'baselineKm') out.textContent = `${Math.round(state.baselineKm)} km`;
          else out.textContent = `${state[k].toFixed(1)}°`;
        }
        draw();
      });
    });

    const flipBtn = shell.controlsEl.querySelector('[data-action="flipB"]');
    if (flipBtn) {
      flipBtn.addEventListener('click', () => {
        state.bDir *= -1;
        resetWuCounts();
        renderControls();
        draw();
      });
    }
    const clearBtn = shell.controlsEl.querySelector('[data-action="clear"]');
    if (clearBtn) {
      clearBtn.addEventListener('click', () => {
        resetWuCounts();
        draw();
      });
    }
    const toggleBtn = shell.controlsEl.querySelector('[data-action="toggle"]');
    if (toggleBtn) {
      toggleBtn.addEventListener('click', () => {
        state.running = !state.running;
        toggleBtn.textContent = state.running ? '暂停' : '继续';
      });
    }

    shell.controlsEl.querySelectorAll('[data-preset]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const p = btn.dataset.preset;
        if (p === 'cold') {
          state.tempK = 0.01;
          resetWuCounts();
        } else if (p === 'warm') {
          state.tempK = 0.15;
          resetWuCounts();
        } else if (p === 't2k') {
          state.baselineKm = 295;
          state.energyGeV = 0.6;
          state.th23Deg = 45.0;
          state.th13Deg = 8.6;
        } else if (p === 'dune') {
          state.baselineKm = 1300;
          state.energyGeV = 2.5;
          state.th23Deg = 45.0;
          state.th13Deg = 8.6;
        } else if (p === 'zero13') {
          state.th13Deg = 0.0;
        }
        renderControls();
        draw();
      });
    });
  }

  const tabs = mountModeTabs(
    shell,
    [
      { key: 'wu', label: '① 吴健雄 ⁶⁰Co 宇称破缺' },
      { key: 'neutrino', label: '② 三代中微子振荡' },
    ],
    state.mode,
    (next) => {
      state.mode = next;
      renderControls();
      draw();
    }
  );

  function stepWu(dt) {
    if (rand() < dt * 16) spawnBetaElectron();
    for (let i = state.electrons.length - 1; i >= 0; i--) {
      const e = state.electrons[i];
      e.x += e.vx * dt;
      e.y += e.vy * dt;
      e.age += dt;
      if (!e.counted && Math.abs(e.y) >= 0.42) {
        e.counted = true;
        if (e.y > 0) state.nUp++;
        else state.nDown++;
      }
      if (e.age > 1.8 || Math.abs(e.y) > 0.54 || Math.abs(e.x) > 0.5) {
        state.electrons.splice(i, 1);
      }
    }
  }

  function drawWuView(ctx, W, H, pal) {
    const pad = 10;
    const midX = W * 0.5;
    const halfW = midX - pad - 10;
    const panelH = H - pad * 2;

    const realX = pad;
    const mirX = midX + 10;

    drawPanelFrame(
      ctx,
      realX,
      pad,
      halfW,
      panelH,
      pal,
      '真实实验室 (实测允许)',
      state.bDir > 0 ? 'J ↑  p_e ↓' : 'J ↓  p_e ↑'
    );
    drawPanelFrame(
      ctx,
      mirX,
      pad,
      halfW,
      panelH,
      pal,
      '镜面反射世界 (自然界禁止)',
      state.bDir > 0 ? "J' ↓  p_e' ↓" : "J' ↑  p_e' ↑"
    );

    // Central Mirror Plane P
    ctx.save();
    ctx.strokeStyle = pal.accent;
    ctx.lineWidth = 2.2;
    ctx.setLineDash([6, 4]);
    ctx.beginPath();
    ctx.moveTo(midX, pad + 6);
    ctx.lineTo(midX, H - pad - 6);
    ctx.stroke();
    ctx.setLineDash([]);
    drawPill(ctx, '镜面 P', midX, pad + 18, {
      bg: pal.bg,
      border: pal.accent,
      color: pal.accent,
    });
    ctx.restore();

    function drawChamber(bx, isMirror) {
      const cx = bx + halfW * 0.46;
      const cy = pad + panelH * 0.5;
      const spanY = panelH * 0.72;
      const spinDir = isMirror ? -state.bDir : state.bDir; // Axial vector flips under vertical mirror!
      const emitPref = -state.bDir; // Polar vector y-component does NOT flip!

      ctx.save();
      // Top & bottom scintillator detectors
      const detW = Math.min(92, halfW * 0.44);
      const detH = 15;
      const topDetY = cy - spanY * 0.46;
      const botDetY = cy + spanY * 0.46 - detH;
      ctx.fillStyle = pal.bgSubtle;
      ctx.strokeStyle = pal.axis;
      ctx.lineWidth = 1.2;
      drawRoundedRect(ctx, cx - detW / 2, topDetY, detW, detH, 4);
      ctx.fill();
      ctx.stroke();
      drawRoundedRect(ctx, cx - detW / 2, botDetY, detW, detH, 4);
      ctx.fill();
      ctx.stroke();

      ctx.font = `600 10.5px ${FONT_MONO}`;
      ctx.fillStyle = pal.ink2;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`上探测 ${state.nUp}`, cx, topDetY + detH / 2);
      ctx.fillText(`下探测 ${state.nDown}`, cx, botDetY + detH / 2);

      // Horizontal solenoid coil ellipse around Co-60 nucleus
      const rx = Math.min(44, halfW * 0.21);
      const ry = 14;
      ctx.strokeStyle = pal.amber;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
      ctx.stroke();

      // Current direction arrows on front arc of coil (reversed in mirror!)
      const currRight = spinDir > 0;
      const ax1 = cx + (currRight ? -14 : 14);
      const ax2 = cx + (currRight ? 14 : -14);
      drawArrow(ctx, ax1, cy + ry, ax2, cy + ry, pal.amber, 2.2, 7);
      ctx.font = `600 10.5px ${FONT_SANS}`;
      ctx.fillStyle = pal.amber;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(currRight ? '电流 I →' : '← 电流 I', cx + rx + 5, cy + 4);

      // Co-60 Nucleus
      ctx.fillStyle = pal.accentSoft;
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(cx, cy, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.font = `700 10.5px ${FONT_MONO}`;
      ctx.fillStyle = pal.ink;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('Co', cx, cy + 0.5);

      // Nuclear spin vector J arrow
      const jLen = 34;
      const jyEnd = cy - spinDir * jLen;
      drawArrow(ctx, cx, cy, cx, jyEnd, pal.accent, 2.8, 9);
      ctx.font = `700 11px ${FONT_SANS}`;
      ctx.fillStyle = pal.accent;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(isMirror ? "自旋 J'" : '自旋 J', cx + 8, jyEnd + spinDir * 8);

      // Preferred beta- emission arrow indicator
      const eYEnd = cy - emitPref * 48;
      drawArrow(ctx, cx - 22, cy, cx - 22, eYEnd, pal.crimson, 2.0, 7, true);
      ctx.font = `600 10.5px ${FONT_SANS}`;
      ctx.fillStyle = pal.crimson;
      ctx.textAlign = 'right';
      ctx.fillText('β⁻ 主发射', cx - 26, (cy + eYEnd) * 0.5);

      // Live beta- electrons
      for (const e of state.electrons) {
        const ex = cx + (isMirror ? -e.x : e.x) * spanY;
        const ey = cy - e.y * spanY;
        ctx.fillStyle = pal.crimson;
        ctx.beginPath();
        ctx.arc(ex, ey, 3.4, 0, Math.PI * 2);
        ctx.fill();
      }

      // Verdict badge
      const isAnti = spinDir * emitPref < 0;
      drawPill(
        ctx,
        isAnti ? '逆自旋发射 · 真实存在' : '同向发射 · 违背宇称对称',
        bx + halfW * 0.5,
        pad + panelH - 14,
        {
          bg: isAnti ? pal.emeraldSoft : pal.crimsonSoft,
          border: isAnti ? pal.emerald : pal.crimson,
          color: isAnti ? pal.emerald : pal.crimson,
        }
      );
      ctx.restore();
    }

    drawChamber(realX, false);
    drawChamber(mirX, true);

    const P = getPolarization();
    const total = state.nUp + state.nDown;
    const asym = total > 0 ? (state.nUp - state.nDown) / total : -state.bDir * P * 0.72;
    setShellMetrics(shell, [
      { label: '核自旋方向 J', value: state.bDir > 0 ? '向上 (↑)' : '向下 (↓)', tone: 'accent' },
      { label: '核极化度 P', value: `${fmt(P * 100, 1)}%`, tone: 'amber' },
      { label: '上/下计数', value: `${state.nUp} / ${state.nDown}`, tone: 'crimson' },
      { label: '实测不对称度', value: `${asym >= 0 ? '+' : ''}${fmt(asym, 2)}`, tone: 'emerald' },
    ]);
  }

  function drawNeutrinoView(ctx, W, H, pal) {
    const pad = 10;
    const gap = 8;
    const topH = 66;
    const botH = H - pad * 2 - gap - topH;
    const botY = pad + topH + gap;
    const fullW = W - pad * 2;

    const lOverE = state.baselineKm / state.energyGeV;
    const curP = evalNeutrinoProbs(lOverE, state.th23Deg, state.th13Deg);

    // Top Strip: Live Propagating Neutrino Beam with Flavor Morphing
    drawPanelFrame(
      ctx,
      pad,
      pad,
      fullW,
      topH,
      pal,
      '加速器 μ 子中微子束流味道演化',
      `L/E = ${fmt(lOverE, 0)} km/GeV`
    );

    const bx0 = pad + 56;
    const bx1 = pad + fullW - 62;
    const by = pad + 42;
    const bLen = Math.max(80, bx1 - bx0);

    ctx.save();
    // Beam segments colored by local dominant flavor mixture
    const segs = 90;
    for (let i = 0; i < segs; i++) {
      const f0 = i / segs;
      const f1 = (i + 1) / segs;
      const le = f0 * Math.max(600, lOverE * 1.15);
      const pr = evalNeutrinoProbs(le, state.th23Deg, state.th13Deg);
      const r = Math.round(14 * pr.pmu + 124 * pr.ptau + 16 * pr.pe);
      const g = Math.round(165 * pr.pmu + 58 * pr.ptau + 185 * pr.pe);
      const b = Math.round(233 * pr.pmu + 237 * pr.ptau + 129 * pr.pe);
      const waveY = Math.sin(f0 * 24 - state.time * 5.2) * 7;
      ctx.strokeStyle = `rgb(${r},${g},${b})`;
      ctx.lineWidth = 4.2;
      ctx.beginPath();
      ctx.moveTo(bx0 + f0 * bLen, by + waveY);
      ctx.lineTo(bx0 + f1 * bLen, by + Math.sin(f1 * 24 - state.time * 5.2) * 7);
      ctx.stroke();
    }

    // Source & Far Detector markers
    ctx.font = `600 10.5px ${FONT_SANS}`;
    ctx.fillStyle = pal.accent;
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    ctx.fillText('ν_μ 源', bx0 - 8, by);
    ctx.fillStyle = pal.emerald;
    ctx.textAlign = 'left';
    ctx.fillText('远探测器', bx1 + 8, by);
    ctx.restore();

    // Main Bottom Plot: P(nu_mu -> nu_e, nu_mu, nu_tau) vs L/E
    drawPanelFrame(ctx, pad, botY, fullW, botH, pal, '三代中微子真空振荡概率 P(ν_μ → ν_β) vs L/E', '∑P = 1.000');
    const px = pad + 40;
    const py = botY + 30;
    const pw = Math.max(100, fullW - 56);
    const ph = Math.max(70, botH - 58);

    const leMax = 1200;
    const mapLE = (v) => px + clamp(v / leMax, 0, 1) * pw;
    const mapP = (p) => py + ph - clamp(p, 0, 1) * ph;

    ctx.save();
    // Grid
    ctx.strokeStyle = pal.grid;
    ctx.lineWidth = 1;
    for (const pTick of [0, 0.25, 0.5, 0.75, 1.0]) {
      const yy = mapP(pTick);
      ctx.beginPath();
      ctx.moveTo(px, yy);
      ctx.lineTo(px + pw, yy);
      ctx.stroke();
    }
    ctx.strokeStyle = pal.axis;
    ctx.beginPath();
    ctx.moveTo(px, py);
    ctx.lineTo(px, py + ph);
    ctx.lineTo(px + pw, py + ph);
    ctx.stroke();

    const samples = 240;
    const ptsMu = [];
    const ptsTau = [];
    const ptsE = [];
    for (let i = 0; i <= samples; i++) {
      const le = (leMax * i) / samples;
      const pr = evalNeutrinoProbs(le, state.th23Deg, state.th13Deg);
      const sx = mapLE(le);
      ptsMu.push([sx, mapP(pr.pmu)]);
      ptsTau.push([sx, mapP(pr.ptau)]);
      ptsE.push([sx, mapP(pr.pe)]);
    }

    function strokeSeries(pts, color, width) {
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.beginPath();
      for (let i = 0; i < pts.length; i++) {
        if (i === 0) ctx.moveTo(pts[i][0], pts[i][1]);
        else ctx.lineTo(pts[i][0], pts[i][1]);
      }
      ctx.stroke();
    }

    strokeSeries(ptsMu, pal.accent, 2.3);
    strokeSeries(ptsTau, pal.violet, 2.1);
    strokeSeries(ptsE, pal.emerald, 2.3);

    // Current L/E cursor
    if (lOverE <= leMax) {
      const cx = mapLE(lOverE);
      ctx.strokeStyle = pal.crimson;
      ctx.lineWidth = 1.5;
      ctx.setLineDash([4, 3]);
      ctx.beginPath();
      ctx.moveTo(cx, py);
      ctx.lineTo(cx, py + ph);
      ctx.stroke();
      ctx.setLineDash([]);

      for (const [val, col] of [
        [curP.pmu, pal.accent],
        [curP.ptau, pal.violet],
        [curP.pe, pal.emerald],
      ]) {
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.arc(cx, mapP(val), 4.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Axis ticks & legend
    ctx.font = `500 10.5px ${FONT_MONO}`;
    ctx.fillStyle = pal.ink3;
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    ctx.fillText('1.0', px - 6, mapP(1));
    ctx.fillText('0.5', px - 6, mapP(0.5));
    ctx.fillText('0.0', px - 6, mapP(0));

    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    for (const t of [0, 300, 600, 900, 1200]) {
      ctx.fillText(`${t}`, mapLE(t), py + ph + 5);
    }
    ctx.textAlign = 'right';
    ctx.fillText('L/E (km/GeV)', px + pw, py + ph + 16);

    // Inline legend
    ctx.font = `600 10.5px ${FONT_SANS}`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillStyle = pal.accent;
    ctx.fillText('━ P(ν_μ→ν_μ) 存活', px + 8, py + 4);
    ctx.fillStyle = pal.violet;
    ctx.fillText('━ P(ν_μ→ν_τ)', px + 132, py + 4);
    ctx.fillStyle = pal.emerald;
    ctx.fillText('━ P(ν_μ→ν_e) 出现', px + 226, py + 4);
    ctx.restore();

    setShellMetrics(shell, [
      { label: '基线/能标 L/E', value: `${fmt(lOverE, 1)} km/GeV`, tone: 'accent' },
      { label: 'P(ν_μ → ν_μ)', value: `${fmt(curP.pmu * 100, 1)}%`, tone: 'accent' },
      { label: 'P(ν_μ → ν_τ)', value: `${fmt(curP.ptau * 100, 1)}%`, tone: 'amber' },
      { label: 'P(ν_μ → ν_e)', value: `${fmt(curP.pe * 100, 2)}%`, tone: 'emerald' },
    ]);
  }

  function draw() {
    const { ctx, width: W, height: H } = setupCanvasContext(shell.canvas);
    const pal = readThemePalette();
    ctx.fillStyle = pal.bg;
    ctx.fillRect(0, 0, W, H);
    if (state.mode === 'wu') drawWuView(ctx, W, H, pal);
    else drawNeutrinoView(ctx, W, H, pal);
  }

  renderControls();
  let disposed = false;
  let rafId = 0;
  let lastTs = performance.now();
  function loop(ts) {
    if (disposed) return;
    const dt = clamp((ts - lastTs) / 1000, 0, 0.05);
    lastTs = ts;
    if (state.running) {
      state.time += dt;
      if (state.mode === 'wu') stepWu(dt);
      draw();
    }
    rafId = requestAnimationFrame(loop);
  }

  const unbind = bindThemeAndResize(containerEl, draw);
  draw();
  rafId = requestAnimationFrame(loop);

  return () => {
    disposed = true;
    cancelAnimationFrame(rafId);
    tabs.destroy();
    unbind();
  };
}

// ============================================================================
// LAB 5: qcd_running_rg — QCD Color Confinement String Breaking & RG Flow
// ============================================================================
function mountQcdRunningRgLab(containerEl, hostApi = null) {
  const isAbelianSign = () => Boolean(hostApi?.getCfFlags?.()?.abelian_qed_sign);
  const R_BREAK = 1.25; // fm string breaking threshold
  const SIGMA = 0.90; // GeV/fm string tension
  const HBAR_C = 0.1973; // GeV*fm
  const DEFAULT_FORMULA =
    'V(r) = -\\frac{4}{3}\\frac{\\alpha_s \\hbar c}{r} + \\sigma r,\\quad \\alpha_s(Q) = \\frac{12\\pi}{(33-2n_f)\\ln(Q^2/\\Lambda_{\\mathrm{QCD}}^2)}';
  const DEFAULT_HINT =
    '在左图直接拖动右侧反夸克（或滑块）拉伸色通量管：势能随距离线性攀升，跨过断裂阈值 r ≈ 1.25 fm 后通量管啪然断裂并在断口由真空激发出新夸克对，形成两个色单态介子！右图对比 QCD 渐近自由下降与 QED 屏蔽上升。';

  const shell = createLabShell(containerEl, {
    title: '实时仿真 · QCD 夸克禁闭与重整化群跑动耦合',
    badge: 'PRT-05 · 色通量管断裂 / 渐近自由',
    formula: DEFAULT_FORMULA,
    hint: DEFAULT_HINT,
    dragTip: '拖动右侧反夸克拉伸色通量管',
  });

  const state = {
    rFm: 0.68,
    logQ: Math.log10(91.2), // Q in GeV, default Z mass 91.2 GeV
    running: true,
    time: 0,
    broken: false,
    breakFlash: 0,
    breakElapsed: 0,
  };

  // Threshold-matched 1-loop QCD alpha_s(Q) anchored at alpha_s(91.2 GeV) = 0.1180 (beta_0 = 11 - 2/3 N_f > 0)
  function alphaSQcd(Q) {
    const mz = 91.19;
    const asMz = 0.118;
    const stepRun = (as0, q0, q1, nf) => {
      const b0 = (33 - 2 * nf) / (12 * Math.PI);
      const denom = 1 + b0 * as0 * Math.log((q1 * q1) / (q0 * q0));
      return denom > 0.08 ? as0 / denom : 2.5;
    };
    const mb = 4.18;
    const mc = 1.27;
    const mt = 172.8;
    if (Q >= mt) {
      const asMt = stepRun(asMz, mz, mt, 5);
      return stepRun(asMt, mt, Q, 6);
    }
    if (Q >= mb) return stepRun(asMz, mz, Q, 5);
    const asMb = stepRun(asMz, mz, mb, 5);
    if (Q >= mc) return stepRun(asMb, mb, Q, 4);
    const asMc = stepRun(asMb, mb, mc, 4);
    return clamp(stepRun(asMc, mc, Math.max(0.45, Q), 3), 0.05, 1.5);
  }

  // Counterfactual 1-loop Abelian-sign RG: remove gluon antiscreening (+11 -> 0), keep only fermion screening beta_0 = -2/3 N_f < 0
  // Anchored at Q_IR = 1.0 GeV with perturbative coupling 0.18 -> weak at IR, blows up toward UV Landau pole at high Q!
  function alphaSAbelian(Q) {
    const qRef = 1.0;
    const aRef = 0.18;
    const stepRunAb = (a0, q0, q1, nf) => {
      const b0 = (-2 * nf) / (12 * Math.PI); // pure fermion screening sign!
      const denom = 1 + b0 * a0 * Math.log((q1 * q1) / (q0 * q0));
      return denom > 0.06 ? a0 / denom : 3.2;
    };
    const mc = 1.27;
    const mb = 4.18;
    const mt = 172.8;
    if (Q <= mc) return clamp(stepRunAb(aRef, qRef, Math.max(0.45, Q), 3), 0.05, 2.5);
    const aMc = stepRunAb(aRef, qRef, mc, 3);
    if (Q <= mb) return clamp(stepRunAb(aMc, mc, Q, 4), 0.05, 2.5);
    const aMb = stepRunAb(aMc, mc, mb, 4);
    if (Q <= mt) return clamp(stepRunAb(aMb, mb, Q, 5), 0.05, 2.5);
    const aMt = stepRunAb(aMb, mb, mt, 5);
    return clamp(stepRunAb(aMt, mt, Q, 6), 0.05, 2.5);
  }

  function alphaS(Q) {
    return isAbelianSign() ? alphaSAbelian(Q) : alphaSQcd(Q);
  }

  // 1-loop QED alpha_EM(Q) charge screening (rising with Q)
  function alphaEM(Q) {
    const a0 = 1 / 137.036;
    const me = 0.000511; // GeV
    // Effective active charged fermion weight sum(N_c Q_f^2)
    let sumQ2 = 1.0; // electron
    if (Q > 0.106) sumQ2 += 1.0; // muon
    if (Q > 0.3) sumQ2 += 3 * (4 / 9 + 1 / 9 + 1 / 9); // u,d,s
    if (Q > 1.3) sumQ2 += 3 * (4 / 9) + 1.0; // c, tau
    if (Q > 4.2) sumQ2 += 3 * (1 / 9); // b
    if (Q > 173) sumQ2 += 3 * (4 / 9); // t
    const logTerm = Math.log(Math.max(1, (Q * Q) / (me * me)));
    // Smooth effective screening calibrated so 1/alpha_EM(M_Z) ≈ 127.95
    const delta = (a0 / (3 * Math.PI)) * (1 + 0.27 * sumQ2) * logTerm;
    return a0 / Math.max(0.75, 1 - delta);
  }

  function cornellV(r, abelian = false) {
    const rr = Math.max(0.08, r);
    const sigmaEff = abelian ? 0 : SIGMA;
    const alphaEff = abelian ? 0.18 : 0.36;
    return (-4 / 3) * ((alphaEff * HBAR_C) / rr) + sigmaEff * rr;
  }

  shell.controlsEl.innerHTML = `
    <div class="af-sb-ctrl">
      <label>夸克间距 r</label>
      <input type="range" data-k="rFm" min="0.18" max="1.80" step="0.02" value="0.68" />
      <span class="af-sb-val" data-v="rFm">0.68 fm</span>
    </div>
    <div class="af-sb-ctrl">
      <label>探测能标 Q</label>
      <input type="range" data-k="logQ" min="-0.15" max="3.30" step="0.02" value="${state.logQ.toFixed(2)}" />
      <span class="af-sb-val" data-v="logQ">91.2 GeV</span>
    </div>
    <div class="af-sb-presets">
      <button type="button" class="af-sb-btn" data-preset="hadron">强子尺度 1 GeV</button>
      <button type="button" class="af-sb-btn is-active" data-preset="zmass">Z 玻色子 91 GeV</button>
      <button type="button" class="af-sb-btn" data-preset="lhc">LHC 1 TeV</button>
      <button type="button" class="af-sb-btn" data-action="snap">拉断通量管</button>
      <button type="button" class="af-sb-btn" data-action="toggle">暂停</button>
      <button type="button" class="af-sb-btn" data-action="reset">重置</button>
    </div>
  `;

  const rSlider = shell.controlsEl.querySelector('[data-k="rFm"]');
  const qSlider = shell.controlsEl.querySelector('[data-k="logQ"]');
  const rVal = shell.controlsEl.querySelector('[data-v="rFm"]');
  const qVal = shell.controlsEl.querySelector('[data-v="logQ"]');
  const toggleBtn = shell.controlsEl.querySelector('[data-action="toggle"]');
  const resetBtn = shell.controlsEl.querySelector('[data-action="reset"]');
  const snapBtn = shell.controlsEl.querySelector('[data-action="snap"]');
  const presetBtns = Array.from(shell.controlsEl.querySelectorAll('[data-preset]'));

  function formatQ(Q) {
    if (Q >= 1000) return `${(Q / 1000).toFixed(2)} TeV`;
    if (Q >= 10) return `${Q.toFixed(1)} GeV`;
    return `${Q.toFixed(2)} GeV`;
  }

  function updateDistance(newR) {
    state.rFm = clamp(newR, 0.18, 1.80);
    if (isAbelianSign()) {
      state.broken = false;
      state.breakFlash = 0;
      state.breakElapsed = 0;
    } else if (!state.broken && state.rFm >= R_BREAK) {
      state.broken = true;
      state.breakFlash = 1.0;
      state.breakElapsed = 0;
    } else if (state.broken && state.rFm < R_BREAK - 0.14) {
      state.broken = false;
      state.breakFlash = 0;
      state.breakElapsed = 0;
    }
    syncUI();
    draw();
  }

  function syncUI() {
    rSlider.value = state.rFm.toFixed(2);
    rVal.textContent = `${state.rFm.toFixed(2)} fm`;
    qSlider.value = state.logQ.toFixed(2);
    qVal.textContent = formatQ(Math.pow(10, state.logQ));
    toggleBtn.textContent = state.running ? '暂停' : '继续';
  }

  rSlider.addEventListener('input', () => updateDistance(parseFloat(rSlider.value)));
  qSlider.addEventListener('input', () => {
    state.logQ = parseFloat(qSlider.value);
    presetBtns.forEach((b) => b.classList.remove('is-active'));
    syncUI();
    draw();
  });

  presetBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const p = btn.dataset.preset;
      if (p === 'hadron') state.logQ = Math.log10(1.0);
      else if (p === 'zmass') state.logQ = Math.log10(91.2);
      else if (p === 'lhc') state.logQ = Math.log10(1000.0);
      presetBtns.forEach((b) => b.classList.toggle('is-active', b === btn));
      syncUI();
      draw();
    });
  });

  snapBtn.addEventListener('click', () => updateDistance(1.56));
  toggleBtn.addEventListener('click', () => {
    state.running = !state.running;
    toggleBtn.textContent = state.running ? '暂停' : '继续';
  });
  resetBtn.addEventListener('click', () => {
    state.rFm = 0.68;
    state.logQ = Math.log10(91.2);
    state.broken = false;
    state.breakFlash = 0;
    state.breakElapsed = 0;
    state.running = true;
    presetBtns.forEach((b) => b.classList.toggle('is-active', b.dataset.preset === 'zmass'));
    syncUI();
    draw();
  });

  // Canvas pointer dragging for the antiquark on left panel
  let draggingQuark = false;
  let lastLayout = { qLeftX: 40, qSpan: 200, tubeY: 80, leftPanelRight: 300 };

  function pointerToR(clientX) {
    const rect = shell.canvas.getBoundingClientRect();
    const x = clientX - rect.left;
    const frac = (x - lastLayout.qLeftX) / Math.max(40, lastLayout.qSpan);
    return 0.18 + clamp(frac, 0, 1) * (1.80 - 0.18);
  }
  function onDown(e) {
    const rect = shell.canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    if (x <= lastLayout.leftPanelRight && y <= lastLayout.tubeY + 55) {
      draggingQuark = true;
      shell.canvas.setPointerCapture?.(e.pointerId);
      updateDistance(pointerToR(e.clientX));
    }
  }
  function onMove(e) {
    if (!draggingQuark) return;
    updateDistance(pointerToR(e.clientX));
  }
  function onUp() {
    draggingQuark = false;
  }
  shell.canvas.addEventListener('pointerdown', onDown);
  shell.canvas.addEventListener('pointermove', onMove);
  shell.canvas.addEventListener('pointerup', onUp);
  shell.canvas.addEventListener('pointercancel', onUp);

  function drawQuarkBead(ctx, x, y, label, fill, ring, textCol = '#FFFFFF') {
    ctx.save();
    ctx.beginPath();
    ctx.arc(x, y, 13, 0, Math.PI * 2);
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = ring;
    ctx.stroke();

    ctx.font = `700 11px ${FONT_MONO}`;
    ctx.fillStyle = textCol;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, x, y + 0.5);
    ctx.restore();
  }

  function drawFluxTube(ctx, x1, x2, y, tension, phase, pal) {
    const len = Math.max(10, x2 - x1);
    const tubeR = 8.5;
    ctx.save();
    // Soft gluon field glow
    const grad = ctx.createLinearGradient(x1, y - tubeR * 2, x1, y + tubeR * 2);
    grad.addColorStop(0, 'rgba(245,158,11,0)');
    grad.addColorStop(0.5, pal.isDark ? 'rgba(245,158,11,0.34)' : 'rgba(217,119,6,0.28)');
    grad.addColorStop(1, 'rgba(245,158,11,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(x1, y - tubeR * 2, len, tubeR * 4);

    // Animated chromoelectric gluon strands
    const strands = 4;
    for (let s = 0; s < strands; s++) {
      const yOff = ((s / (strands - 1)) - 0.5) * 11;
      ctx.beginPath();
      const segs = 36;
      for (let i = 0; i <= segs; i++) {
        const f = i / segs;
        const xx = x1 + f * len;
        const env = Math.sin(Math.PI * f);
        const vib = Math.sin(f * 14 - phase * 5 + s * 1.6) * (1.8 + tension * 2.4) * env;
        const yy = y + yOff * (0.45 + 0.55 * env) + vib;
        if (i === 0) ctx.moveTo(xx, yy);
        else ctx.lineTo(xx, yy);
      }
      ctx.strokeStyle = s % 2 === 0 ? pal.amber : pal.crimson;
      ctx.lineWidth = 1.5;
      ctx.globalAlpha = 0.78;
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    ctx.restore();
  }

  // Spreading QED-like dipole field lines when non-Abelian flux-tube confinement vanishes
  function drawAbelianDipoleLines(ctx, x1, x2, y, pal) {
    const midX = (x1 + x2) * 0.5;
    const span = Math.max(24, x2 - x1);
    ctx.save();
    ctx.strokeStyle = pal.isDark ? 'rgba(56,189,248,0.42)' : 'rgba(14,116,144,0.36)';
    ctx.lineWidth = 1.25;
    ctx.setLineDash([4, 3]);
    for (const arch of [-42, -24, -10, 10, 24, 42]) {
      const h = arch * clamp(span / 120, 0.5, 1.25);
      ctx.beginPath();
      ctx.moveTo(x1, y);
      ctx.quadraticCurveTo(midX, y + h, x2, y);
      ctx.stroke();
    }
    ctx.setLineDash([]);
    ctx.restore();
  }

  function draw() {
    const { ctx, width: W, height: H } = setupCanvasContext(shell.canvas);
    const pal = readThemePalette();
    ctx.fillStyle = pal.bg;
    ctx.fillRect(0, 0, W, H);

    const cfAbelian = isAbelianSign();
    const pad = 10;
    const gap = 10;
    const leftW = Math.round((W - pad * 2 - gap) * 0.52);
    const rightW = W - pad * 2 - gap - leftW;
    const leftX = pad;
    const rightX = pad + leftW + gap;
    const panelH = H - pad * 2;

    const topH = Math.round((panelH - gap) * 0.52);
    const botH = panelH - gap - topH;
    const botY = pad + topH + gap;

    // Left Top: Color Flux Tube & String Breaking vs Abelian Free-Quark Dipole
    drawPanelFrame(
      ctx,
      leftX,
      pad,
      leftW,
      topH,
      pal,
      cfAbelian ? '阿贝尔极限：通量管消散 · 禁闭消失' : '色磁通管拉伸与真空弦断裂',
      cfAbelian ? 'σ = 0 · 自由夸克!' : state.broken ? '双色单态介子!' : `r=${fmt(state.rFm, 2)} fm`
    );

    const qLeftX = leftX + 34;
    const qSpan = Math.max(80, leftW - 68);
    const tubeY = pad + topH * 0.52;
    const frac = (state.rFm - 0.18) / (1.80 - 0.18);
    const qRightX = qLeftX + frac * qSpan;
    lastLayout = { qLeftX, qSpan, tubeY, leftPanelRight: leftX + leftW };

    ctx.save();
    if (cfAbelian) {
      // No gluon self-interaction -> no squeezed flux tube, spreading Coulomb dipole lines, free quarks!
      drawAbelianDipoleLines(ctx, qLeftX, qRightX, tubeY, pal);
      drawQuarkBead(ctx, qLeftX, tubeY, 'q', pal.crimson, '#FFFFFF');
      drawQuarkBead(ctx, qRightX, tubeY, 'q̄', pal.cyan, '#FFFFFF');

      ctx.font = `600 10.5px ${FONT_SANS}`;
      ctx.fillStyle = pal.ink2;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      ctx.fillText('自由夸克 q', qLeftX, tubeY + 17);
      ctx.fillText('自由反夸克 q̄', qRightX, tubeY + 17);

      drawPill(ctx, '⚠ 无胶子自耦合：通量管消失，夸克可自由分离 (σ=0)', leftX + leftW * 0.5, pad + topH - 14, {
        bg: pal.crimsonSoft,
        border: pal.crimson,
        color: pal.crimson,
        font: `700 9.5px ${FONT_SANS}`,
      });
    } else if (!state.broken) {
      const stress = clamp(state.rFm / R_BREAK, 0, 1);
      drawFluxTube(ctx, qLeftX, qRightX, tubeY, stress, state.time, pal);
      drawQuarkBead(ctx, qLeftX, tubeY, 'q', pal.crimson, '#FFFFFF');
      drawQuarkBead(ctx, qRightX, tubeY, 'q̄', pal.cyan, '#FFFFFF');

      // Subtle color labels
      ctx.font = `600 10.5px ${FONT_SANS}`;
      ctx.fillStyle = pal.ink2;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      ctx.fillText('红 (R)', qLeftX, tubeY + 17);
      ctx.fillText('反红 (R̄)', qRightX, tubeY + 17);

      const eTube = Math.max(0, SIGMA * state.rFm);
      drawPill(ctx, `通量管张力能 σr ≈ ${fmt(eTube, 2)} GeV`, leftX + leftW * 0.5, pad + topH - 14, {
        bg: stress > 0.8 ? pal.crimsonSoft : pal.amberSoft,
        border: stress > 0.8 ? pal.crimson : pal.amber,
        color: stress > 0.8 ? pal.crimson : pal.amber,
      });
    } else {
      // Broken into two color-singlet mesons!
      const relax = clamp(state.breakElapsed * 1.4, 0, 1);
      const midX = (qLeftX + qRightX) * 0.5;
      const gapHalf = 14 + relax * 18;
      const newAntiX = Math.max(qLeftX + 32, midX - gapHalf);
      const newQuarkX = Math.min(qRightX - 32, midX + gapHalf);

      drawFluxTube(ctx, qLeftX, newAntiX, tubeY, 0.25, state.time, pal);
      drawFluxTube(ctx, newQuarkX, qRightX, tubeY, 0.25, state.time + 1.2, pal);

      // Flash spark at break midpoint
      if (state.breakFlash > 0.02) {
        ctx.beginPath();
        ctx.arc(midX, tubeY, 10 + (1 - state.breakFlash) * 28, 0, Math.PI * 2);
        ctx.strokeStyle = pal.amber;
        ctx.globalAlpha = state.breakFlash * 0.9;
        ctx.lineWidth = 2.6;
        ctx.stroke();
        ctx.globalAlpha = 1;
      }

      drawQuarkBead(ctx, qLeftX, tubeY, 'q', pal.crimson, '#FFFFFF');
      drawQuarkBead(ctx, newAntiX, tubeY, "q̄'", pal.cyan, pal.amber);
      drawQuarkBead(ctx, newQuarkX, tubeY, "q'", pal.crimson, pal.amber);
      drawQuarkBead(ctx, qRightX, tubeY, 'q̄', pal.cyan, '#FFFFFF');

      ctx.font = `600 10.5px ${FONT_SANS}`;
      ctx.fillStyle = pal.emerald;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      ctx.fillText('介子 1 (色单态)', (qLeftX + newAntiX) * 0.5, tubeY + 17);
      ctx.fillText('介子 2 (色单态)', (newQuarkX + qRightX) * 0.5, tubeY + 17);

      drawPill(ctx, '弦断裂！真空激发出新 q̄\'q\' 对 — 无法孤立自由夸克', leftX + leftW * 0.5, pad + topH - 14, {
        bg: pal.emeraldSoft,
        border: pal.emerald,
        color: pal.emerald,
      });
    }
    ctx.restore();

    // Left Bottom: Cornell Potential V(r) vs Abelian Coulomb Potential (σ=0)
    drawPanelFrame(
      ctx,
      leftX,
      botY,
      leftW,
      botH,
      pal,
      cfAbelian ? '纯库仑势 V(r)=−4α/3r (对比康奈尔虚线)' : '康奈尔禁闭势 V(r) = −4α_s/3r + σr',
      cfAbelian ? 'σ=0 无禁闭' : 'σ≈0.90 GeV/fm'
    );
    const px1 = leftX + 38;
    const py1 = botY + 26;
    const pw1 = Math.max(60, leftW - 50);
    const ph1 = Math.max(44, botH - 46);
    const mapR = (r) => px1 + ((r - 0.1) / 1.75) * pw1;
    const mapV = (v) => py1 + ph1 - clamp((v + 0.8) / 2.6, 0, 1) * ph1;

    ctx.save();
    ctx.strokeStyle = pal.grid;
    ctx.lineWidth = 1;
    const y0 = mapV(0);
    ctx.beginPath();
    ctx.moveTo(px1, y0);
    ctx.lineTo(px1 + pw1, y0);
    ctx.stroke();

    // String breaking threshold horizontal dashed line (only prominent in QCD mode)
    const vBreak = cornellV(R_BREAK, false);
    const yBrk = mapV(vBreak);
    if (!cfAbelian) {
      ctx.strokeStyle = pal.crimson;
      ctx.setLineDash([4, 3]);
      ctx.beginPath();
      ctx.moveTo(px1, yBrk);
      ctx.lineTo(px1 + pw1, yBrk);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    ctx.strokeStyle = pal.axis;
    ctx.beginPath();
    ctx.moveTo(px1, py1);
    ctx.lineTo(px1, py1 + ph1);
    ctx.lineTo(px1 + pw1, py1 + ph1);
    ctx.stroke();

    if (cfAbelian) {
      // Faint dashed QCD Cornell reference
      ctx.strokeStyle = pal.ink3;
      ctx.lineWidth = 1.2;
      ctx.setLineDash([4, 3]);
      ctx.beginPath();
      for (let i = 0; i <= 80; i++) {
        const r = 0.14 + ((R_BREAK - 0.14) * i) / 80;
        const sx = mapR(r);
        const sy = mapV(cornellV(r, false));
        if (i === 0) ctx.moveTo(sx, sy);
        else ctx.lineTo(sx, sy);
      }
      ctx.stroke();
      ctx.setLineDash([]);

      // Active Abelian Coulomb potential (approaches 0 at large r -> free quarks!)
      ctx.strokeStyle = pal.crimson;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      for (let i = 0; i <= 90; i++) {
        const r = 0.14 + ((1.80 - 0.14) * i) / 90;
        const sx = mapR(r);
        const sy = mapV(cornellV(r, true));
        if (i === 0) ctx.moveTo(sx, sy);
        else ctx.lineTo(sx, sy);
      }
      ctx.stroke();

      const vCurAb = cornellV(state.rFm, true);
      ctx.fillStyle = pal.crimson;
      ctx.beginPath();
      ctx.arc(mapR(state.rFm), mapV(vCurAb), 4.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.font = `500 9.5px ${FONT_MONO}`;
      ctx.fillStyle = pal.crimson;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'bottom';
      ctx.fillText('V(r)→0 (无线性禁闭)', px1 + 6, y0 - 3);
    } else {
      // Cornell curve (solid up to R_BREAK)
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      for (let i = 0; i <= 80; i++) {
        const r = 0.14 + ((R_BREAK - 0.14) * i) / 80;
        const sx = mapR(r);
        const sy = mapV(cornellV(r, false));
        if (i === 0) ctx.moveTo(sx, sy);
        else ctx.lineTo(sx, sy);
      }
      ctx.stroke();

      // Post-breaking flat plateau (two mesons energy)
      ctx.strokeStyle = pal.emerald;
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.moveTo(mapR(R_BREAK), yBrk);
      ctx.lineTo(mapR(1.80), yBrk);
      ctx.stroke();

      // Current r dot
      const vCur = state.broken ? vBreak : cornellV(state.rFm, false);
      ctx.fillStyle = state.broken ? pal.emerald : pal.crimson;
      ctx.beginPath();
      ctx.arc(mapR(state.rFm), mapV(vCur), 4.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.font = `500 10.5px ${FONT_MONO}`;
      ctx.fillStyle = pal.crimson;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'bottom';
      ctx.fillText('断裂阈 2m_q', px1 + 6, yBrk - 2);
    }

    ctx.fillStyle = pal.ink3;
    ctx.font = `500 10.5px ${FONT_MONO}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillText('0.5', mapR(0.5), py1 + ph1 + 3);
    ctx.fillText('1.25 fm', mapR(1.25), py1 + ph1 + 3);
    ctx.restore();

    // Right Panel: Renormalization Group Running Couplings
    const Qnow = Math.pow(10, state.logQ);
    const asQcdNow = alphaSQcd(Qnow);
    const asAbNow = alphaSAbelian(Qnow);
    const asNow = cfAbelian ? asAbNow : asQcdNow;
    const aemNow = alphaEM(Qnow);
    const activeNf = Qnow >= 172.8 ? 6 : Qnow >= 4.18 ? 5 : Qnow >= 1.27 ? 4 : 3;
    const beta0Val = cfAbelian ? (-2 * activeNf) / 3 : 11 - (2 * activeNf) / 3;

    drawPanelFrame(
      ctx,
      rightX,
      pad,
      rightW,
      panelH,
      pal,
      cfAbelian ? 'RG 反转：阿贝尔屏蔽 (朗道极点) vs 渐近自由' : '重整化群跑动耦合 α_s(Q) vs α_EM(Q)',
      cfAbelian ? `β₀=${fmt(beta0Val, 2)}<0` : `Q=${formatQ(Qnow)}`
    );
    const px2 = rightX + 42;
    const py2 = pad + 34;
    const pw2 = Math.max(80, rightW - 84);
    const ph2 = Math.max(90, panelH - 70);

    const lqMin = -0.15;
    const lqMax = 3.30;
    const mapLQ = (lq) => px2 + ((lq - lqMin) / (lqMax - lqMin)) * pw2;
    const mapAS = (a) => py2 + ph2 - clamp(a / (cfAbelian ? 0.95 : 0.72), 0, 1) * ph2;
    // Right Y-axis for alpha_EM from 0.0072 to 0.0082 (1/138.9 to 1/122)
    const mapAEM = (a) => py2 + ph2 - clamp((a - 0.00715) / 0.00105, 0, 1) * ph2;

    ctx.save();
    // Vertical log-decade grid lines (1, 10, 100, 1000 GeV)
    ctx.strokeStyle = pal.grid;
    ctx.lineWidth = 1;
    for (const dec of [0, 1, 2, 3]) {
      const gx = mapLQ(dec);
      ctx.beginPath();
      ctx.moveTo(gx, py2);
      ctx.lineTo(gx, py2 + ph2);
      ctx.stroke();
    }

    // Left & Right axes
    ctx.strokeStyle = pal.axis;
    ctx.beginPath();
    ctx.moveTo(px2, py2);
    ctx.lineTo(px2, py2 + ph2);
    ctx.lineTo(px2 + pw2, py2 + ph2);
    ctx.lineTo(px2 + pw2, py2);
    ctx.stroke();

    if (cfAbelian) {
      // Dashed true QCD asymptotic-freedom curve for direct comparison
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 1.6;
      ctx.setLineDash([4, 3]);
      ctx.beginPath();
      for (let i = 0; i <= 120; i++) {
        const lq = lqMin + ((lqMax - lqMin) * i) / 120;
        const a = alphaSQcd(Math.pow(10, lq));
        const sx = mapLQ(lq);
        const sy = mapAS(a);
        if (i === 0) ctx.moveTo(sx, sy);
        else ctx.lineTo(sx, sy);
      }
      ctx.stroke();
      ctx.setLineDash([]);

      // Active Abelian QED-sign curve (beta_0 = -2/3 Nf < 0 -> rises toward UV Landau pole!)
      ctx.strokeStyle = pal.crimson;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      for (let i = 0; i <= 120; i++) {
        const lq = lqMin + ((lqMax - lqMin) * i) / 120;
        const a = alphaSAbelian(Math.pow(10, lq));
        const sx = mapLQ(lq);
        const sy = mapAS(a);
        if (i === 0) ctx.moveTo(sx, sy);
        else ctx.lineTo(sx, sy);
      }
      ctx.stroke();

      // Landau pole warning tag near high-Q top-right
      ctx.font = `700 9.5px ${FONT_SANS}`;
      ctx.fillStyle = pal.crimson;
      ctx.textAlign = 'right';
      ctx.textBaseline = 'top';
      ctx.fillText('⚠ 高能发散 → UV 朗道极点 ↑', px2 + pw2 - 4, py2 + 4);
    } else {
      // QCD alpha_s(Q) curve (asymptotic freedom -> decreasing!)
      ctx.strokeStyle = pal.crimson;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      for (let i = 0; i <= 120; i++) {
        const lq = lqMin + ((lqMax - lqMin) * i) / 120;
        const a = alphaSQcd(Math.pow(10, lq));
        const sx = mapLQ(lq);
        const sy = mapAS(a);
        if (i === 0) ctx.moveTo(sx, sy);
        else ctx.lineTo(sx, sy);
      }
      ctx.stroke();

      // QED alpha_EM(Q) curve (charge screening -> increasing!)
      ctx.strokeStyle = pal.emerald;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      for (let i = 0; i <= 120; i++) {
        const lq = lqMin + ((lqMax - lqMin) * i) / 120;
        const a = alphaEM(Math.pow(10, lq));
        const sx = mapLQ(lq);
        const sy = mapAEM(a);
        if (i === 0) ctx.moveTo(sx, sy);
        else ctx.lineTo(sx, sy);
      }
      ctx.stroke();
    }

    // Current Q vertical marker & dots
    const qx = mapLQ(state.logQ);
    ctx.strokeStyle = pal.accent;
    ctx.lineWidth = 1.4;
    ctx.setLineDash([4, 3]);
    ctx.beginPath();
    ctx.moveTo(qx, py2);
    ctx.lineTo(qx, py2 + ph2);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle = pal.crimson;
    ctx.beginPath();
    ctx.arc(qx, mapAS(asNow), 4.6, 0, Math.PI * 2);
    ctx.fill();
    if (cfAbelian) {
      ctx.fillStyle = pal.accent;
      ctx.beginPath();
      ctx.arc(qx, mapAS(asQcdNow), 3.6, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = pal.emerald;
      ctx.beginPath();
      ctx.arc(qx, mapAEM(aemNow), 4.6, 0, Math.PI * 2);
      ctx.fill();
    }

    // Axis ticks
    ctx.font = `500 10.5px ${FONT_MONO}`;
    ctx.fillStyle = pal.crimson;
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    if (cfAbelian) {
      ctx.fillText('0.8', px2 - 5, mapAS(0.8));
      ctx.fillText('0.4', px2 - 5, mapAS(0.4));
      ctx.fillText('0.1', px2 - 5, mapAS(0.1));
    } else {
      ctx.fillText('0.6', px2 - 5, mapAS(0.6));
      ctx.fillText('0.3', px2 - 5, mapAS(0.3));
      ctx.fillText('0.1', px2 - 5, mapAS(0.1));

      ctx.fillStyle = pal.emerald;
      ctx.textAlign = 'left';
      ctx.fillText('1/125', px2 + pw2 + 4, mapAEM(1 / 125));
      ctx.fillText('1/137', px2 + pw2 + 4, mapAEM(1 / 137.04));
    }

    ctx.fillStyle = pal.ink3;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    for (const [dec, lbl] of [
      [0, '1'],
      [1, '10'],
      [2, '10²'],
      [3, '10³'],
    ]) {
      ctx.fillText(lbl, mapLQ(dec), py2 + ph2 + 5);
    }
    ctx.fillText('Q (GeV)', px2 + pw2 * 0.5, py2 + ph2 + 18);

    // Inline legend
    ctx.font = `600 10.5px ${FONT_SANS}`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    if (cfAbelian) {
      ctx.fillStyle = pal.crimson;
      ctx.fillText('━ 阿贝尔屏蔽 α(Q) ↑ (β₀<0)', px2 + 6, py2 + 20);
      ctx.fillStyle = pal.accent;
      ctx.fillText('-- 原 SU(3) 渐近自由 ↓ (β₀>0)', px2 + 6, py2 + 35);
    } else {
      ctx.fillStyle = pal.crimson;
      ctx.fillText('━ α_s(Q) 渐近自由 ↓', px2 + 6, py2 + 4);
      ctx.fillStyle = pal.emerald;
      ctx.fillText('━ α_EM(Q) 屏蔽增长 ↑', px2 + 6, py2 + 19);
    }
    ctx.restore();

    if (cfAbelian) {
      setShellMetrics(shell, [
        { label: '单圈系数 β₀', value: `${fmt(beta0Val, 2)} (去掉胶子 +11)`, tone: 'crimson' },
        { label: '阿贝尔耦合 α(Q)', value: `${fmt(asNow, 4)} (原 QCD ${fmt(asQcdNow, 4)})`, tone: 'crimson' },
        { label: '弦张力 σ', value: '0 GeV/fm (禁闭消失)', tone: 'amber' },
        { label: 'UV 渐近行为', value: '高能发散 (朗道极点)', tone: 'crimson' },
      ]);
      shell.setFormula(
        `\\beta_0^{\\text{Abelian}} = -\\frac{2}{3}N_f = ${fmt(beta0Val, 2)} < 0,\\quad \\alpha(Q) \\uparrow \\text{ (UV 朗道极点)},\\quad \\sigma = 0`
      );
      shell.setHint(
        `阿贝尔 QED 符号反事实已激活：去掉非阿贝尔胶子反屏蔽项 11 后，β₀ = −2Nf/3 变为负值，强耦合彻底反转——低能趋弱且色通量管禁闭消失（σ = 0，夸克自由逃逸），高能反冲向紫外朗道极点发散！`
      );
    } else {
      setShellMetrics(shell, [
        { label: '夸克间距 r', value: `${fmt(state.rFm, 2)} fm`, tone: state.broken ? 'emerald' : 'accent' },
        { label: '色通量状态', value: state.broken ? '已断裂 → 2 介子' : `束缚能 ${fmt(cornellV(state.rFm, false), 2)} GeV`, tone: state.broken ? 'emerald' : 'amber' },
        { label: '强耦合 α_s(Q)', value: fmt(asNow, 4), tone: 'crimson' },
        { label: '电磁耦合 α_EM⁻¹(Q)', value: fmt(1 / aemNow, 2), tone: 'emerald' },
      ]);
      shell.setFormula(DEFAULT_FORMULA);
      shell.setHint(DEFAULT_HINT);
    }
  }

  let disposed = false;
  let rafId = 0;
  let lastTs = performance.now();
  function loop(ts) {
    if (disposed) return;
    const dt = clamp((ts - lastTs) / 1000, 0, 0.05);
    lastTs = ts;
    if (state.running) {
      state.time += dt;
      if (state.broken && !isAbelianSign()) {
        state.breakFlash = Math.max(0, state.breakFlash - dt * 1.4);
        state.breakElapsed = Math.min(2, state.breakElapsed + dt);
      }
      draw();
    }
    rafId = requestAnimationFrame(loop);
  }

  const unbindCf = hostApi?.onCfChange?.(() => {
    if (isAbelianSign()) {
      state.broken = false;
      state.breakFlash = 0;
    } else {
      state.broken = state.rFm >= R_BREAK;
    }
    draw();
  });
  const unbind = bindThemeAndResize(containerEl, draw);
  syncUI();
  draw();
  rafId = requestAnimationFrame(loop);

  return () => {
    disposed = true;
    cancelAnimationFrame(rafId);
    shell.canvas.removeEventListener('pointerdown', onDown);
    shell.canvas.removeEventListener('pointermove', onMove);
    shell.canvas.removeEventListener('pointerup', onUp);
    shell.canvas.removeEventListener('pointercancel', onUp);
    unbindCf?.();
    unbind();
  };
}

// ============================================================================
// LAB 6: stellar_chandrasekhar — Degeneracy Pressure & Chandrasekhar Limit
// ============================================================================
function mountStellarChandrasekharLab(containerEl, hostApi = null) {
  const isNoRel = () => Boolean(hostApi?.getCfFlags?.()?.no_relativity_deg);
  const R_EARTH_KM = 6371;
  const M_TOV = 2.05; // Neutron star TOV limit (~2.05 M_sun)

  const shell = createLabShell(containerEl, {
    title: '实时仿真 · 简并压与钱德拉塞卡极限',
    badge: 'AST-02 · 白矮星 / 超新星坍缩',
    formula:
      'M_{\\mathrm{Ch}} \\approx 1.44\\left(\\frac{2}{\\mu_e}\\right)^2 M_\\odot,\\quad R(M) \\approx R_* \\left(\\frac{M}{M_{\\mathrm{Ch}}}\\right)^{-1/3}\\!\\sqrt{1 - \\left(\\frac{M}{M_{\\mathrm{Ch}}}\\right)^{4/3}}',
    hint: '拖动致密核质量 M/M☉：质量越大白矮星反而越紧致！逼近钱德拉塞卡极限 1.44 M☉ 时电子趋于极端相对论态（P_e ∝ ρ⁴/³ 无法抗衡引力），越过极限瞬间触发超新星爆发并坍缩为脉冲中子星或黑洞！',
  });

  const rand = mulberry32(20260602);
  const state = {
    mass: 1.02, // Sirius B
    muE: 2.0,
    running: true,
    time: 0,
    prevRegime: 'wd',
    collapseT: 0,
    ejecta: [],
  };

  function getMCh() {
    return 1.44 * Math.pow(2.0 / state.muE, 2);
  }

  function getRegime(m = state.mass) {
    if (isNoRel()) return 'wd';
    const mCh = getMCh();
    if (m < mCh) return 'wd';
    if (m <= M_TOV) return 'ns';
    return 'bh';
  }

  // Nauenberg (1972) relativistic white dwarf radius in km (or non-relativistic R ∝ M^-1/3 when c -> inf)
  function wdRadiusKm(m, mCh) {
    const x = Math.max(0.05, m / mCh);
    const rStar = 8200 * (2.0 / state.muE);
    if (isNoRel()) {
      return rStar * Math.pow(x, -1 / 3);
    }
    if (x >= 0.9999) return 0;
    return rStar * Math.pow(x, -1 / 3) * Math.sqrt(Math.max(0, 1 - Math.pow(x, 4 / 3)));
  }

  function triggerCollapse() {
    state.collapseT = 0.001;
    state.ejecta = [];
    for (let i = 0; i < 36; i++) {
      const ang = (2 * Math.PI * i) / 36 + (rand() - 0.5) * 0.14;
      state.ejecta.push({
        ang,
        spd: 0.55 + rand() * 0.75,
        size: 1.8 + rand() * 2.2,
      });
    }
  }

  shell.controlsEl.innerHTML = `
    <div class="af-sb-ctrl">
      <label>星体质量 M/M<sub>☉</sub></label>
      <input type="range" data-k="mass" min="0.30" max="2.20" step="0.01" value="1.02" />
      <span class="af-sb-val" data-v="mass">1.02 M☉</span>
    </div>
    <div class="af-sb-ctrl">
      <label>电子分子量 μ<sub>e</sub></label>
      <input type="range" data-k="muE" min="1.80" max="2.20" step="0.02" value="2.00" />
      <span class="af-sb-val" data-v="muE">2.00</span>
    </div>
    <div class="af-sb-presets">
      <button type="button" class="af-sb-btn is-active" data-preset="sirius">天狼星 B (1.02)</button>
      <button type="button" class="af-sb-btn" data-preset="crit">逼近极限 (1.41)</button>
      <button type="button" class="af-sb-btn" data-preset="ns">超新星/中子星 (1.65)</button>
      <button type="button" class="af-sb-btn" data-preset="bh">黑洞坍缩 (2.15)</button>
      <button type="button" class="af-sb-btn" data-action="toggle">暂停</button>
      <button type="button" class="af-sb-btn" data-action="reset">重置</button>
    </div>
  `;

  const mSlider = shell.controlsEl.querySelector('[data-k="mass"]');
  const muSlider = shell.controlsEl.querySelector('[data-k="muE"]');
  const mVal = shell.controlsEl.querySelector('[data-v="mass"]');
  const muVal = shell.controlsEl.querySelector('[data-v="muE"]');
  const toggleBtn = shell.controlsEl.querySelector('[data-action="toggle"]');
  const resetBtn = shell.controlsEl.querySelector('[data-action="reset"]');
  const presetBtns = Array.from(shell.controlsEl.querySelectorAll('[data-preset]'));

  function applyMassChange() {
    const reg = getRegime();
    if (reg !== 'wd' && state.prevRegime === 'wd') {
      triggerCollapse();
    } else if (reg === 'bh' && state.prevRegime === 'ns') {
      triggerCollapse();
    } else if (reg === 'wd') {
      state.collapseT = 0;
    }
    state.prevRegime = reg;
  }

  function syncUI() {
    mSlider.value = state.mass.toFixed(2);
    mVal.textContent = `${state.mass.toFixed(2)} M☉`;
    muSlider.value = state.muE.toFixed(2);
    muVal.textContent = state.muE.toFixed(2);
    toggleBtn.textContent = state.running ? '暂停' : '继续';
  }

  mSlider.addEventListener('input', () => {
    state.mass = parseFloat(mSlider.value);
    presetBtns.forEach((b) => b.classList.remove('is-active'));
    applyMassChange();
    syncUI();
    draw();
  });
  muSlider.addEventListener('input', () => {
    state.muE = parseFloat(muSlider.value);
    applyMassChange();
    syncUI();
    draw();
  });

  presetBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const p = btn.dataset.preset;
      if (p === 'sirius') state.mass = 1.02;
      else if (p === 'crit') state.mass = Math.max(0.3, getMCh() - 0.03);
      else if (p === 'ns') state.mass = 1.65;
      else if (p === 'bh') state.mass = 2.15;
      presetBtns.forEach((b) => b.classList.toggle('is-active', b === btn));
      applyMassChange();
      syncUI();
      draw();
    });
  });

  toggleBtn.addEventListener('click', () => {
    state.running = !state.running;
    toggleBtn.textContent = state.running ? '暂停' : '继续';
  });
  resetBtn.addEventListener('click', () => {
    state.mass = 1.02;
    state.muE = 2.0;
    state.prevRegime = 'wd';
    state.collapseT = 0;
    state.running = true;
    presetBtns.forEach((b) => b.classList.toggle('is-active', b.dataset.preset === 'sirius'));
    syncUI();
    draw();
  });

  function draw() {
    const { ctx, width: W, height: H } = setupCanvasContext(shell.canvas);
    const pal = readThemePalette();
    ctx.fillStyle = pal.bg;
    ctx.fillRect(0, 0, W, H);

    const pad = 10;
    const gap = 10;
    const leftW = Math.round((W - pad * 2 - gap) * 0.49);
    const rightW = W - pad * 2 - gap - leftW;
    const leftX = pad;
    const rightX = pad + leftW + gap;
    const panelH = H - pad * 2;

    const cfNoRel = isNoRel();
    const mCh = getMCh();
    const regime = getRegime();
    const rKm = regime === 'wd' ? wdRadiusKm(state.mass, mCh) : regime === 'ns' ? 11.4 : 2.95 * state.mass;

    // Core density estimate in g/cm^3
    let logRhoC = 6.5;
    if (regime === 'wd') {
      const rCm = Math.max(8e7, rKm * 1e5);
      const meanRho = (state.mass * 1.989e33) / ((4 / 3) * Math.PI * rCm * rCm * rCm);
      logRhoC = Math.log10(Math.max(1e4, meanRho * 6.0));
    } else if (regime === 'ns') {
      logRhoC = 14.7 + 0.3 * (state.mass - mCh);
    } else {
      logRhoC = 15.8;
    }

    // Left Panel: Star Equilibrium / Supernova Collapse Animation
    const leftTitle =
      regime === 'wd'
        ? '白矮星：电子简并压 vs 引力'
        : regime === 'ns'
          ? '超新星坍缩 → 脉冲中子星'
          : '超越 TOV 极限 → 恒星级黑洞';
    drawPanelFrame(ctx, leftX, pad, leftW, panelH, pal, leftTitle, `M_Ch=${fmt(mCh, 2)}M☉`);

    const cx = leftX + leftW * 0.5;
    const cy = pad + panelH * 0.49;
    const maxVisR = Math.min(leftW, panelH) * 0.30;

    ctx.save();
    if (regime === 'wd') {
      // Earth reference dashed circle (6371 km)
      const earthVisR = clamp((R_EARTH_KM / 12000) * maxVisR, 18, maxVisR * 0.9);
      ctx.strokeStyle = pal.axis;
      ctx.lineWidth = 1.2;
      ctx.setLineDash([4, 3]);
      ctx.beginPath();
      ctx.arc(cx, cy, earthVisR, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.font = `500 10.5px ${FONT_SANS}`;
      ctx.fillStyle = pal.ink3;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText('地球半径', cx + earthVisR + 5, cy - earthVisR * 0.55);

      // White Dwarf sphere scaled to rKm
      const starR = clamp((rKm / 12000) * maxVisR, 11, maxVisR * 1.05);
      const stress = clamp(state.mass / mCh, 0, 1);
      const pulse = Math.sin(state.time * (3 + stress * 8)) * (0.8 + stress * 1.6);
      const drawR = Math.max(9, starR + pulse);

      const grad = ctx.createRadialGradient(cx - drawR * 0.25, cy - drawR * 0.25, 2, cx, cy, drawR * 1.15);
      grad.addColorStop(0, '#FFFFFF');
      grad.addColorStop(0.55, stress > 0.9 ? '#FDE68A' : '#BAE6FD');
      grad.addColorStop(1, stress > 0.9 ? pal.amber : pal.accent);
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(cx, cy, drawR, 0, Math.PI * 2);
      ctx.fill();

      // Outward Degeneracy Pressure arrows (cyan) vs Inward Gravity arrows (crimson)
      const arrowCount = 6;
      const aLen = 14 + stress * 14;
      for (let i = 0; i < arrowCount; i++) {
        const ang = (2 * Math.PI * i) / arrowCount + state.time * 0.15;
        const ux = Math.cos(ang);
        const uy = Math.sin(ang);
        // Outward P_e from inside surface
        drawArrow(ctx, cx + ux * (drawR * 0.42), cy + uy * (drawR * 0.42), cx + ux * (drawR * 0.42 + aLen * 0.65), cy + uy * (drawR * 0.42 + aLen * 0.65), pal.emerald, 1.8, 5.5);
        // Inward P_G from outside
        drawArrow(ctx, cx + ux * (drawR + aLen + 6), cy + uy * (drawR + aLen + 6), cx + ux * (drawR + 4), cy + uy * (drawR + 4), pal.crimson, 2.0, 6);
      }

      drawPill(
        ctx,
        stress > 0.93 ? '相对论简并极限！即将失稳坍缩' : '电子简并压 P_e = 引力压缩 P_G',
        cx,
        pad + panelH - 16,
        {
          bg: stress > 0.93 ? pal.crimsonSoft : pal.emeraldSoft,
          border: stress > 0.93 ? pal.crimson : pal.emerald,
          color: stress > 0.93 ? pal.crimson : pal.emerald,
        }
      );
    } else if (regime === 'ns') {
      // Expanding supernova shockwave ring
      if (state.collapseT > 0 && state.collapseT < 3.5) {
        const shockR = 14 + state.collapseT * maxVisR * 1.1;
        const alpha = clamp(1 - state.collapseT / 3.5, 0, 1);
        ctx.strokeStyle = pal.amber;
        ctx.globalAlpha = alpha * 0.85;
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        ctx.arc(cx, cy, shockR, 0, Math.PI * 2);
        ctx.stroke();
        for (const ej of state.ejecta) {
          const er = 10 + state.collapseT * ej.spd * maxVisR * 1.15;
          ctx.fillStyle = pal.crimson;
          ctx.beginPath();
          ctx.arc(cx + Math.cos(ej.ang) * er, cy + Math.sin(ej.ang) * er, ej.size, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = 1;
      }

      // Rotating pulsar magnetic jets
      const jetAng = state.time * 4.5;
      const jx = Math.cos(jetAng) * maxVisR * 0.95;
      const jy = Math.sin(jetAng) * maxVisR * 0.95;
      ctx.strokeStyle = pal.cyan;
      ctx.lineWidth = 4;
      ctx.globalAlpha = 0.55;
      ctx.beginPath();
      ctx.moveTo(cx - jx, cy - jy);
      ctx.lineTo(cx + jx, cy + jy);
      ctx.stroke();
      ctx.globalAlpha = 1;

      // Dense glowing Neutron Star core (~11 km)
      ctx.fillStyle = pal.accentSoft;
      ctx.beginPath();
      ctx.arc(cx, cy, 18, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = pal.cyan;
      ctx.beginPath();
      ctx.arc(cx, cy, 8.5, 0, Math.PI * 2);
      ctx.fill();

      drawPill(ctx, '中子简并压支撑 · 半径仅 ~11 km', cx, pad + panelH - 16, {
        bg: pal.accentSoft,
        border: pal.accent,
        color: pal.accent,
      });
    } else {
      // Black hole event horizon + amber photon ring + infalling streaks
      if (state.collapseT > 0 && state.collapseT < 3.0) {
        const shockR = 18 + state.collapseT * maxVisR * 1.1;
        ctx.strokeStyle = pal.crimson;
        ctx.globalAlpha = clamp(1 - state.collapseT / 3.0, 0, 1);
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(cx, cy, shockR, 0, Math.PI * 2);
        ctx.stroke();
        ctx.globalAlpha = 1;
      }

      const bhR = 22;
      // Accretion / photon ring glow
      const halo = ctx.createRadialGradient(cx, cy, bhR * 0.9, cx, cy, bhR * 2.2);
      halo.addColorStop(0, 'rgba(245,158,11,0.9)');
      halo.addColorStop(0.35, 'rgba(245,158,11,0.35)');
      halo.addColorStop(1, 'rgba(245,158,11,0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(cx, cy, bhR * 2.2, 0, Math.PI * 2);
      ctx.fill();

      // Infalling spirals
      for (let i = 0; i < 10; i++) {
        const phase = (state.time * 1.4 + i * 0.63) % 1;
        const ang = i * 0.628 + phase * 3.1;
        const rIn = bhR + (1 - phase) * maxVisR * 0.8;
        ctx.fillStyle = pal.amber;
        ctx.globalAlpha = phase * 0.85;
        ctx.beginPath();
        ctx.arc(cx + Math.cos(ang) * rIn, cy + Math.sin(ang) * rIn, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      // Event horizon dark core
      ctx.fillStyle = '#09090B';
      ctx.strokeStyle = pal.amber;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(cx, cy, bhR, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      drawPill(ctx, `引力彻底压垮简并压 · 视界 R_s=${fmt(rKm, 1)} km`, cx, pad + panelH - 16, {
        bg: pal.crimsonSoft,
        border: pal.crimson,
        color: pal.crimson,
      });
    }
    ctx.restore();

    // Right Panel split: Top = Mass-Radius R(M), Bottom = Core Density Log Ruler
    const topH = Math.round((panelH - gap) * 0.62);
    const botH = panelH - gap - topH;
    const botY = pad + topH + gap;

    drawPanelFrame(ctx, rightX, pad, rightW, topH, pal, '白矮星质量-半径曲线 R(M)', '单位: 10³ km');
    const px = rightX + 36;
    const py = pad + 28;
    const pw = Math.max(70, rightW - 48);
    const ph = Math.max(56, topH - 48);

    const mapM = (m) => px + ((m - 0.3) / (2.2 - 0.3)) * pw;
    const mapR = (rk) => py + ph - clamp(rk / 14500, 0, 1) * ph;

    ctx.save();
    // Grid + Earth radius dashed line
    const yEarth = mapR(R_EARTH_KM);
    ctx.strokeStyle = pal.grid;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(px, yEarth);
    ctx.lineTo(px + pw, yEarth);
    ctx.stroke();

    // M_Ch vertical dashed line (vanishes in c->inf non-relativistic degeneracy)
    const xCh = mapM(clamp(mCh, 0.3, 2.2));
    const xTov = mapM(M_TOV);
    if (!cfNoRel) {
      ctx.strokeStyle = pal.crimson;
      ctx.setLineDash([4, 3]);
      ctx.beginPath();
      ctx.moveTo(xCh, py);
      ctx.lineTo(xCh, py + ph);
      ctx.stroke();
      // M_TOV vertical dashed line
      ctx.strokeStyle = pal.amber;
      ctx.beginPath();
      ctx.moveTo(xTov, py);
      ctx.lineTo(xTov, py + ph);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // Axes
    ctx.strokeStyle = pal.axis;
    ctx.beginPath();
    ctx.moveTo(px, py);
    ctx.lineTo(px, py + ph);
    ctx.lineTo(px + pw, py + ph);
    ctx.stroke();

    // Exact R(M) curve (full 0.3..2.2 M_sun non-relativistic R ∝ M^-1/3 when cfNoRel)
    ctx.strokeStyle = cfNoRel ? pal.crimson : pal.accent;
    ctx.lineWidth = 2.3;
    ctx.beginPath();
    const steps = 100;
    const mMaxCurve = cfNoRel ? 2.2 : Math.min(mCh, 2.2);
    for (let i = 0; i <= steps; i++) {
      const m = 0.3 + ((mMaxCurve - 0.3) * i) / steps;
      const rk = wdRadiusKm(m, mCh);
      const sx = mapM(m);
      const sy = mapR(rk);
      if (i === 0) ctx.moveTo(sx, sy);
      else ctx.lineTo(sx, sy);
    }
    ctx.stroke();

    if (cfNoRel) {
      ctx.font = `700 9.5px ${FONT_SANS}`;
      ctx.fillStyle = pal.crimson;
      ctx.textAlign = 'right';
      ctx.textBaseline = 'top';
      ctx.fillText('⚠ c→∞ 非相对论：R∝M⁻¹/³ 永不触零 (M_Ch→∞)', px + pw - 2, py + 4);
    }

    // Current operating point
    const curX = mapM(state.mass);
    const curY = mapR(regime === 'wd' ? rKm : 120);
    ctx.fillStyle = regime === 'wd' ? pal.emerald : pal.crimson;
    ctx.beginPath();
    ctx.arc(curX, curY, 4.8, 0, Math.PI * 2);
    ctx.fill();

    // Labels
    ctx.font = `500 10.5px ${FONT_MONO}`;
    ctx.fillStyle = pal.ink3;
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    ctx.fillText('12', px - 5, mapR(12000));
    ctx.fillText('6.4', px - 5, yEarth);
    ctx.fillText('0', px - 5, py + ph);

    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillText('0.5', mapM(0.5), py + ph + 4);
    if (!cfNoRel) {
      ctx.fillStyle = pal.crimson;
      ctx.fillText('M_Ch', xCh, py + ph + 4);
      ctx.fillStyle = pal.amber;
      ctx.fillText('TOV', xTov, py + ph + 4);
    } else {
      ctx.fillStyle = pal.ink3;
      ctx.fillText('1.5', mapM(1.5), py + ph + 4);
      ctx.fillText('2.2 M☉', mapM(2.15), py + ph + 4);
    }
    ctx.restore();

    // Right Bottom: Core Density Logarithmic Scale Ruler
    drawPanelFrame(ctx, rightX, botY, rightW, botH, pal, '核心密度对数标尺 log₁₀(ρ_c)', `10^${fmt(logRhoC, 1)} g/cm³`);
    const rx0 = rightX + 18;
    const rw = Math.max(80, rightW - 36);
    const barY = botY + botH * 0.56;
    const barH = 12;

    ctx.save();
    const gradBar = ctx.createLinearGradient(rx0, barY, rx0 + rw, barY);
    gradBar.addColorStop(0, pal.emerald);
    gradBar.addColorStop(0.5, pal.accent);
    gradBar.addColorStop(0.8, pal.amber);
    gradBar.addColorStop(1, pal.crimson);
    ctx.fillStyle = gradBar;
    drawRoundedRect(ctx, rx0, barY - barH / 2, rw, barH, 6);
    ctx.fill();

    const mapLogRho = (lr) => rx0 + clamp(lr / 16, 0, 1) * rw;
    const ptrX = mapLogRho(logRhoC);
    ctx.fillStyle = pal.ink;
    ctx.beginPath();
    ctx.moveTo(ptrX, barY - barH / 2 - 2);
    ctx.lineTo(ptrX - 5, barY - barH / 2 - 9);
    ctx.lineTo(ptrX + 5, barY - barH / 2 - 9);
    ctx.closePath();
    ctx.fill();

    ctx.font = `500 10.5px ${FONT_SANS}`;
    ctx.fillStyle = pal.ink3;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    for (const [lr, lbl] of [
      [2, '太阳核 10²'],
      [7, '白矮星 10⁷'],
      [14.7, '中子星 10¹⁵'],
    ]) {
      const tx = clamp(mapLogRho(lr), rx0 + 24, rx0 + rw - 28);
      ctx.fillText(lbl, tx, barY + 10);
    }
    ctx.restore();

    const xFermi = Math.pow(Math.pow(10, logRhoC) / 1.95e6, 1 / 3);
    const stageStr = cfNoRel
      ? '非相对论白矮星 (无坍缩上限)'
      : regime === 'wd'
        ? '稳定白矮星'
        : regime === 'ns'
          ? '中子星 (超新星爆发)'
          : '黑洞 (视界坍缩)';
    setShellMetrics(shell, [
      { label: '天体终态', value: stageStr, tone: cfNoRel ? 'amber' : regime === 'wd' ? 'emerald' : 'crimson' },
      { label: '星体半径 R', value: regime === 'wd' ? `${fmt(rKm, 0)} km` : `${fmt(rKm, 1)} km`, tone: 'accent' },
      { label: '核心密度 ρ_c', value: `10^${fmt(logRhoC, 2)} g/cm³`, tone: 'amber' },
      { label: '相对论参数 x_F', value: cfNoRel ? '已关闭 (c→∞)' : regime === 'wd' ? fmt(xFermi, 2) : '超相对论坍缩', tone: cfNoRel || regime !== 'wd' ? 'crimson' : '' },
    ]);
  }

  let disposed = false;
  let rafId = 0;
  let lastTs = performance.now();
  function loop(ts) {
    if (disposed) return;
    const dt = clamp((ts - lastTs) / 1000, 0, 0.05);
    lastTs = ts;
    if (state.running) {
      state.time += dt;
      if (state.collapseT > 0 && state.collapseT < 4.5) {
        state.collapseT += dt * 1.1;
      }
      draw();
    }
    rafId = requestAnimationFrame(loop);
  }

  const unbindCfCh = hostApi?.onCfChange?.(() => {
    applyMassChange();
    draw();
  });
  const unbind = bindThemeAndResize(containerEl, draw);
  syncUI();
  draw();
  rafId = requestAnimationFrame(loop);

  return () => {
    disposed = true;
    cancelAnimationFrame(rafId);
    unbindCfCh?.();
    unbind();
  };
}

// ============================================================================
// LAB 7: friedmann_cosmos — RK4 Friedmann Cosmology & Dark Energy Expansion
// ============================================================================
function mountFriedmannCosmosLab(containerEl, hostApi = null) {
  const isZeroLambda = () => Boolean(hostApi?.getCfFlags?.()?.zero_lambda);
  const H0_INV_GYR = 14.42; // 1/H0 in Gyr for H0 = 67.8 km/s/Mpc

  const shell = createLabShell(containerEl, {
    title: '实时仿真 · 弗里德曼方程与暗能量宇宙膨胀',
    badge: 'AST-03 · 宇宙学 / RK4 标度因子求解',
    formula:
      '\\left(\\frac{\\dot{a}}{a}\\right)^2 = H_0^2\\left(\\frac{\\Omega_m}{a^3} + \\frac{\\Omega_k}{a^2} + \\Omega_\\Lambda\\right),\\quad \\ddot{a} = H_0^2\\left(-\\frac{\\Omega_m}{2a^2} + \\Omega_\\Lambda a\\right),\\quad q_0 = \\frac{\\Omega_m}{2} - \\Omega_\\Lambda',
    hint: '通过四阶龙格-库塔（RK4）实时积分弗里德曼方程求解标度因子 a(t)：调节物质密度 Ω_m 与暗能量 Ω_Λ 对比 ΛCDM 加速膨胀、爱因斯坦-德西特减速膨胀与高密度闭合宇宙的大坍缩命运！',
  });

  const rand = mulberry32(20260703);
  const galaxies = [];
  for (let i = 0; i < 34; i++) {
    // Seeded comoving coordinates in [-1, 1]^2
    const gx = (rand() * 2 - 1) * 0.92;
    const gy = (rand() * 2 - 1) * 0.92;
    const r = Math.hypot(gx, gy);
    if (r < 0.08) continue;
    galaxies.push({
      x: gx,
      y: gy,
      size: 1.8 + rand() * 2.4,
      tilt: rand() * Math.PI,
      spiral: rand() > 0.35,
    });
  }

  const state = {
    om: 0.31,
    ol: 0.69,
    running: true,
    animFrac: 0.36, // position along solved curve [0, 1]
    curve: [],
    t0Gyr: 13.78,
    hasBigBang: true,
    hasBigCrunch: false,
    crunchGyr: Infinity,
    edsCurve: [],
  };

  function rk4Step(a, v, h, om, ol) {
    const acc = (aa) => {
      const safeA = Math.max(0.012, aa);
      return -0.5 * om / (safeA * safeA) + ol * safeA;
    };
    const k1a = v;
    const k1v = acc(a);
    const k2a = v + 0.5 * h * k1v;
    const k2v = acc(a + 0.5 * h * k1a);
    const k3a = v + 0.5 * h * k2v;
    const k3v = acc(a + 0.5 * h * k2a);
    const k4a = v + h * k3v;
    const k4v = acc(a + h * k3a);
    return {
      a: a + (h / 6) * (k1a + 2 * k2a + 2 * k3a + k4a),
      v: v + (h / 6) * (k1v + 2 * k2v + 2 * k3v + k4v),
    };
  }

  function solveFriedmann(om, ol) {
    const dt = 0.008; // dimensionless H0*t step
    const back = [];
    let a = 1.0;
    let v = 1.0;
    let tau = 0.0;
    let hitBB = false;
    let tBB = 0;

    // Integrate backward from today (tau=0, a=1, v=1)
    for (let i = 0; i < 420; i++) {
      const nxt = rk4Step(a, v, -dt, om, ol);
      if (nxt.a <= 0.015) {
        // Linearly interpolate exact a=0 crossing
        const f = a / Math.max(1e-6, a - nxt.a);
        tBB = -(tau - f * dt);
        back.push({ tau: -tBB, a: 0, v: Math.max(0.1, v) });
        hitBB = true;
        break;
      }
      a = nxt.a;
      v = nxt.v;
      tau -= dt;
      back.push({ tau, a, v });
      if (tau < -2.4) break;
    }
    back.reverse();

    // Integrate forward from today (tau=0, a=1, v=1)
    const fwd = [{ tau: 0, a: 1, v: 1 }];
    a = 1.0;
    v = 1.0;
    tau = 0.0;
    let hitCrunch = false;
    let tCrunch = Infinity;
    for (let i = 0; i < 320; i++) {
      const nxt = rk4Step(a, v, dt, om, ol);
      if (nxt.a <= 0.015) {
        const f = a / Math.max(1e-6, a - nxt.a);
        tCrunch = tau + f * dt;
        fwd.push({ tau: tCrunch, a: 0, v: nxt.v });
        hitCrunch = true;
        break;
      }
      a = nxt.a;
      v = nxt.v;
      tau += dt;
      fwd.push({ tau, a, v });
      if (a > 4.6 || tau > 2.2) break;
    }

    const full = back.concat(fwd);
    return {
      points: full,
      hasBigBang: hitBB,
      t0Gyr: hitBB ? tBB * H0_INV_GYR : Math.abs(full[0].tau) * H0_INV_GYR,
      hasBigCrunch: hitCrunch,
      crunchGyr: hitCrunch ? tCrunch * H0_INV_GYR : Infinity,
    };
  }

  state.edsCurve = solveFriedmann(1.0, 0.0).points;

  function getEffOl() {
    return isZeroLambda() ? 0 : state.ol;
  }

  function recompute() {
    const res = solveFriedmann(state.om, getEffOl());
    state.curve = res.points;
    state.t0Gyr = res.t0Gyr;
    state.hasBigBang = res.hasBigBang;
    state.hasBigCrunch = res.hasBigCrunch;
    state.crunchGyr = res.crunchGyr;
  }

  recompute();

  shell.controlsEl.innerHTML = `
    <div class="af-sb-ctrl">
      <label>物质密度 Ω<sub>m</sub></label>
      <input type="range" data-k="om" min="0.00" max="2.50" step="0.01" value="0.31" />
      <span class="af-sb-val" data-v="om">0.31</span>
    </div>
    <div class="af-sb-ctrl">
      <label>暗能量 Ω<sub>Λ</sub></label>
      <input type="range" data-k="ol" min="-0.40" max="1.40" step="0.01" value="0.69" />
      <span class="af-sb-val" data-v="ol">0.69</span>
    </div>
    <div class="af-sb-presets">
      <button type="button" class="af-sb-btn is-active" data-preset="lcdm">ΛCDM 真实宇宙 (0.31, 0.69)</button>
      <button type="button" class="af-sb-btn" data-preset="eds">爱因斯坦-德西特 (1, 0)</button>
      <button type="button" class="af-sb-btn" data-preset="crunch">闭合大坍缩 (2.2, 0)</button>
      <button type="button" class="af-sb-btn" data-preset="inflate">纯暗能量暴胀 (0.05, 0.95)</button>
      <button type="button" class="af-sb-btn" data-action="toggle">暂停</button>
      <button type="button" class="af-sb-btn" data-action="replay">重播膨胀</button>
    </div>
  `;

  const omSlider = shell.controlsEl.querySelector('[data-k="om"]');
  const olSlider = shell.controlsEl.querySelector('[data-k="ol"]');
  const omVal = shell.controlsEl.querySelector('[data-v="om"]');
  const olVal = shell.controlsEl.querySelector('[data-v="ol"]');
  const toggleBtn = shell.controlsEl.querySelector('[data-action="toggle"]');
  const replayBtn = shell.controlsEl.querySelector('[data-action="replay"]');
  const presetBtns = Array.from(shell.controlsEl.querySelectorAll('[data-preset]'));

  function syncUI() {
    omSlider.value = state.om.toFixed(2);
    omVal.textContent = state.om.toFixed(2);
    olSlider.value = state.ol.toFixed(2);
    olVal.textContent = state.ol.toFixed(2);
    toggleBtn.textContent = state.running ? '暂停' : '继续';
  }

  omSlider.addEventListener('input', () => {
    state.om = parseFloat(omSlider.value);
    presetBtns.forEach((b) => b.classList.remove('is-active'));
    recompute();
    syncUI();
    draw();
  });
  olSlider.addEventListener('input', () => {
    state.ol = parseFloat(olSlider.value);
    presetBtns.forEach((b) => b.classList.remove('is-active'));
    recompute();
    syncUI();
    draw();
  });

  presetBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const p = btn.dataset.preset;
      if (p === 'lcdm') {
        state.om = 0.31;
        state.ol = 0.69;
      } else if (p === 'eds') {
        state.om = 1.0;
        state.ol = 0.0;
      } else if (p === 'crunch') {
        state.om = 2.2;
        state.ol = 0.0;
      } else if (p === 'inflate') {
        state.om = 0.05;
        state.ol = 0.95;
      }
      presetBtns.forEach((b) => b.classList.toggle('is-active', b === btn));
      state.animFrac = 0.05;
      recompute();
      syncUI();
      draw();
    });
  });

  toggleBtn.addEventListener('click', () => {
    state.running = !state.running;
    toggleBtn.textContent = state.running ? '暂停' : '继续';
  });
  replayBtn.addEventListener('click', () => {
    state.animFrac = 0.02;
    state.running = true;
    syncUI();
    draw();
  });

  function draw() {
    const { ctx, width: W, height: H } = setupCanvasContext(shell.canvas);
    const pal = readThemePalette();
    ctx.fillStyle = pal.bg;
    ctx.fillRect(0, 0, W, H);

    const pad = 10;
    const gap = 10;
    const leftW = Math.round((W - pad * 2 - gap) * 0.55);
    const rightW = W - pad * 2 - gap - leftW;
    const leftX = pad;
    const rightX = pad + leftW + gap;
    const panelH = H - pad * 2;

    const cfZeroL = isZeroLambda();
    const effOl = getEffOl();
    const ok = 1 - state.om - effOl;
    const q0 = 0.5 * state.om - effOl;
    const pts = state.curve;
    const curIdx = clamp(Math.floor(state.animFrac * (pts.length - 1)), 0, pts.length - 1);
    const curPt = pts[curIdx] || { tau: 0, a: 1, v: 1 };

    // Left Panel: Scale Factor a(t) evolution plot
    drawPanelFrame(
      ctx,
      leftX,
      pad,
      leftW,
      panelH,
      pal,
      '宇宙标度因子 a(t) 演化 (RK4)',
      state.hasBigBang ? `t₀=${fmt(state.t0Gyr, 2)} Gyr` : '无大爆炸反弹'
    );

    const px = leftX + 38;
    const py = pad + 32;
    const pw = Math.max(80, leftW - 52);
    const ph = Math.max(80, panelH - 64);

    const tMinGyr = -22;
    const tMaxGyr = 28;
    const aMaxPlot = 3.2;
    const mapT = (tg) => px + clamp((tg - tMinGyr) / (tMaxGyr - tMinGyr), 0, 1) * pw;
    const mapA = (a) => py + ph - clamp(a / aMaxPlot, 0, 1) * ph;

    ctx.save();
    // Grid
    ctx.strokeStyle = pal.grid;
    ctx.lineWidth = 1;
    for (const aTick of [1, 2, 3]) {
      const yy = mapA(aTick);
      ctx.beginPath();
      ctx.moveTo(px, yy);
      ctx.lineTo(px + pw, yy);
      ctx.stroke();
    }
    const xToday = mapT(0);
    ctx.strokeStyle = pal.amber;
    ctx.setLineDash([4, 3]);
    ctx.beginPath();
    ctx.moveTo(xToday, py);
    ctx.lineTo(xToday, py + ph);
    ctx.stroke();
    ctx.setLineDash([]);

    // Axes
    ctx.strokeStyle = pal.axis;
    ctx.beginPath();
    ctx.moveTo(px, py);
    ctx.lineTo(px, py + ph);
    ctx.lineTo(px + pw, py + ph);
    ctx.stroke();

    // Reference Einstein-de Sitter (1, 0) dashed curve
    ctx.strokeStyle = pal.ink3;
    ctx.lineWidth = 1.3;
    ctx.setLineDash([4, 3]);
    ctx.beginPath();
    let started = false;
    for (const p of state.edsCurve) {
      const tg = p.tau * H0_INV_GYR;
      if (tg < tMinGyr || tg > tMaxGyr || p.a > aMaxPlot) continue;
      if (!started) {
        ctx.moveTo(mapT(tg), mapA(p.a));
        started = true;
      } else {
        ctx.lineTo(mapT(tg), mapA(p.a));
      }
    }
    ctx.stroke();
    ctx.setLineDash([]);

    // Active Friedmann curve
    ctx.strokeStyle = state.hasBigCrunch ? pal.crimson : q0 < 0 ? pal.accent : pal.emerald;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    started = false;
    for (const p of pts) {
      const tg = p.tau * H0_INV_GYR;
      if (tg < tMinGyr || tg > tMaxGyr || p.a > aMaxPlot) continue;
      const sx = mapT(tg);
      const sy = mapA(p.a);
      if (!started) {
        ctx.moveTo(sx, sy);
        started = true;
      } else {
        ctx.lineTo(sx, sy);
      }
    }
    ctx.stroke();

    // Today dot (t=0, a=1)
    ctx.fillStyle = pal.amber;
    ctx.beginPath();
    ctx.arc(xToday, mapA(1.0), 4.2, 0, Math.PI * 2);
    ctx.fill();

    // Live animated time cursor dot
    const curTGyr = clamp(curPt.tau * H0_INV_GYR, tMinGyr, tMaxGyr);
    const curA = clamp(curPt.a, 0, aMaxPlot);
    ctx.fillStyle = pal.crimsonSoft;
    ctx.beginPath();
    ctx.arc(mapT(curTGyr), mapA(curA), 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = pal.crimson;
    ctx.beginPath();
    ctx.arc(mapT(curTGyr), mapA(curA), 4.5, 0, Math.PI * 2);
    ctx.fill();

    // Ticks & labels
    ctx.font = `500 10.5px ${FONT_MONO}`;
    ctx.fillStyle = pal.ink3;
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    ctx.fillText('3.0', px - 5, mapA(3));
    ctx.fillText('2.0', px - 5, mapA(2));
    ctx.fillText('1.0', px - 5, mapA(1));
    ctx.fillText('0', px - 5, py + ph);

    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    for (const tg of [-15, 0, 15, 25]) {
      ctx.fillStyle = tg === 0 ? pal.amber : pal.ink3;
      ctx.fillText(tg === 0 ? '今天' : `${tg > 0 ? '+' : ''}${tg}`, mapT(tg), py + ph + 5);
    }
    ctx.fillStyle = pal.ink3;
    ctx.textAlign = 'right';
    ctx.fillText('t − t₀ (Gyr)', px + pw, py + ph + 17);

    // Inline legend
    ctx.font = `600 10.5px ${FONT_SANS}`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillStyle = cfZeroL || state.hasBigCrunch ? pal.crimson : pal.accent;
    ctx.fillText(cfZeroL ? '━ ⚠ Λ=0 无暗能量减速膨胀' : '━ 当前宇宙模型', px + 6, py + 4);
    ctx.fillStyle = pal.ink3;
    ctx.fillText('--- EdS 参考 (1, 0)', px + 6, py + 19);
    ctx.restore();

    // Right Panel: Expanding Comoving Grid + Galaxies + Cosmic Budget Bar
    drawPanelFrame(
      ctx,
      rightX,
      pad,
      rightW,
      panelH,
      pal,
      '共动空间网格与星系膨胀',
      `a=${fmt(curPt.a, 2)}`
    );

    const gx0 = rightX + 12;
    const gy0 = pad + 30;
    const gw = rightW - 24;
    const gh = panelH - 76;
    const gcx = gx0 + gw * 0.5;
    const gcy = gy0 + gh * 0.5;
    const halfSpan = Math.min(gw, gh) * 0.44;
    const visScale = clamp(0.18 + curPt.a * 0.55, 0.14, 1.85);
    const expanding = curPt.v >= 0;

    ctx.save();
    // Clip galaxy viewport
    ctx.beginPath();
    drawRoundedRect(ctx, gx0, gy0, gw, gh, 6);
    ctx.clip();
    ctx.fillStyle = pal.isDark ? '#0B0E17' : '#F6F4EE';
    ctx.fillRect(gx0, gy0, gw, gh);

    // Expanding comoving coordinate grid lines
    const spacing = Math.max(12, halfSpan * 0.42 * visScale);
    ctx.strokeStyle = pal.isDark ? 'rgba(56,189,248,0.16)' : 'rgba(14,116,144,0.16)';
    ctx.lineWidth = 1;
    const count = Math.ceil(Math.max(gw, gh) / spacing) + 1;
    for (let i = -count; i <= count; i++) {
      const lx = gcx + i * spacing;
      const ly = gcy + i * spacing;
      ctx.beginPath();
      ctx.moveTo(lx, gy0);
      ctx.lineTo(lx, gy0 + gh);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(gx0, ly);
      ctx.lineTo(gx0 + gw, ly);
      ctx.stroke();
    }

    // Galaxies riding the comoving grid (redshifted if expanding, blueshifted if crunching)
    for (const g of galaxies) {
      const sx = gcx + g.x * halfSpan * visScale * 1.15;
      const sy = gcy + g.y * halfSpan * visScale * 1.15;
      if (sx < gx0 - 10 || sx > gx0 + gw + 10 || sy < gy0 - 10 || sy > gy0 + gh + 10) continue;
      const dist = Math.hypot(g.x, g.y);
      const col = expanding ? (dist > 0.55 ? pal.crimson : pal.amber) : pal.cyan;
      ctx.save();
      ctx.translate(sx, sy);
      ctx.rotate(g.tilt);
      ctx.fillStyle = col;
      ctx.globalAlpha = 0.88;
      ctx.beginPath();
      ctx.ellipse(0, 0, g.size * 1.5, g.size * 0.72, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(0, 0, g.size * 0.45, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Observer at center
    ctx.fillStyle = pal.emerald;
    ctx.beginPath();
    ctx.arc(gcx, gcy, 3.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Cosmic budget stacked bar + status below viewport
    const barX = rightX + 14;
    const barY = gy0 + gh + 10;
    const barW = rightW - 28;
    const barH = 10;
    const sumAbs = Math.max(0.01, state.om + Math.max(0, effOl) + Math.abs(ok));
    const wM = (state.om / sumAbs) * barW;
    const wL = (Math.max(0, effOl) / sumAbs) * barW;
    const wK = Math.max(0, barW - wM - wL);

    ctx.save();
    ctx.fillStyle = pal.amber;
    ctx.fillRect(barX, barY, wM, barH);
    ctx.fillStyle = pal.violet;
    ctx.fillRect(barX + wM, barY, wL, barH);
    ctx.fillStyle = pal.ink3;
    ctx.fillRect(barX + wM + wL, barY, wK, barH);

    ctx.font = `600 10.5px ${FONT_SANS}`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillStyle = pal.amber;
    ctx.fillText(`物质 ${fmt(state.om, 2)}`, barX, barY + 14);
    ctx.fillStyle = cfZeroL ? pal.crimson : pal.violet;
    ctx.textAlign = 'center';
    ctx.fillText(cfZeroL ? '暗能量 0.00 (已关)' : `暗能量 ${fmt(effOl, 2)}`, barX + barW * 0.5, barY + 14);
    ctx.fillStyle = pal.ink3;
    ctx.textAlign = 'right';
    ctx.fillText(`曲率 ${ok >= 0 ? '+' : ''}${fmt(ok, 2)}`, barX + barW, barY + 14);
    ctx.restore();

    const fate = state.hasBigCrunch
      ? `闭合大坍缩 (+${fmt(state.crunchGyr, 1)} Gyr)`
      : !state.hasBigBang
        ? '无大爆炸反弹加速'
        : q0 < -0.05
          ? '暗能量主导加速膨胀'
          : '减速永恒膨胀';
    const geom = Math.abs(ok) < 0.03 ? '平坦空间' : ok > 0 ? '开放双曲' : '闭合球面';
    setShellMetrics(shell, [
      { label: '宇宙年龄 t₀', value: state.hasBigBang ? `${fmt(state.t0Gyr, 2)} Gyr` : '无奇点反弹', tone: 'accent' },
      { label: '减速参数 q₀', value: `${q0 >= 0 ? '+' : ''}${fmt(q0, 3)}`, tone: q0 < 0 ? 'emerald' : 'amber' },
      { label: '空间曲率 Ω_k', value: `${ok >= 0 ? '+' : ''}${fmt(ok, 2)} (${geom})` },
      { label: '宇宙终态', value: fate, tone: state.hasBigCrunch ? 'crimson' : 'emerald' },
    ]);
  }

  let disposed = false;
  let rafId = 0;
  let lastTs = performance.now();
  function loop(ts) {
    if (disposed) return;
    const dt = clamp((ts - lastTs) / 1000, 0, 0.05);
    lastTs = ts;
    if (state.running) {
      state.animFrac += dt * 0.14;
      if (state.animFrac > 1.0) state.animFrac = 0.0;
      draw();
    }
    rafId = requestAnimationFrame(loop);
  }

  const unbindCfFr = hostApi?.onCfChange?.(() => {
    recompute();
    draw();
  });
  const unbind = bindThemeAndResize(containerEl, draw);
  syncUI();
  draw();
  rafId = requestAnimationFrame(loop);

  return () => {
    disposed = true;
    cancelAnimationFrame(rafId);
    unbindCfFr?.();
    unbind();
  };
}

// ============================================================================
// LAB 8: mhd_alfven_mirror — Magnetic Mirror Loss Cone & Frozen-In Alfvén Waves
// ============================================================================
function mountMhdAlfvenMirrorLab(containerEl) {
  const MU0 = 4 * Math.PI * 1e-7;

  const shell = createLabShell(containerEl, {
    title: '实时仿真 · 磁镜约束与阿尔文波',
    badge: 'AST-04 · 等离子体物理 / 磁流体力学',
    formula:
      '\\mu = \\frac{m v_\\perp^2}{2B} = \\mathrm{const},\\quad \\sin\\alpha_c = \\sqrt{\\frac{B_{\\min}}{B_{\\max}}},\\quad v_A = \\frac{B_0}{\\sqrt{\\mu_0\\rho}}',
    hint: '磁镜模式下拖动初始螺距角 α₀ 跨越临界损失锥角 α_c = arcsin√(B_min/B_max)，直观观察粒子在磁喉口反射还是逃逸；切换阿尔文波模式体验磁力线冻结与横向磁张力波传播。',
  });

  const state = {
    mode: 'mirror', // 'mirror' | 'alfven'
    // Mirror parameters
    pitchDeg: 52,
    mirrorRatio: 3.5,
    running: true,
    time: 0,
    // Particle state in normalized bottle z in [-1, 1], speed v0 = 1
    z: 0,
    vz: 0,
    vPerp: 0,
    phi: 0,
    escaped: false,
    escapeTimer: 0,
    trail: [],
    // Alfven parameters
    bFieldT: 2.0,
    densityMicro: 1.0, // x 1e-6 kg/m^3
    ampRatio: 0.24,
    pulseActive: false,
    pulseX: -0.2,
  };

  function getLossConeDeg() {
    return (Math.asin(Math.sqrt(1 / state.mirrorRatio)) * 180) / Math.PI;
  }

  function bProfile(z) {
    // B(z)/B_min = 1 + (Rm - 1) * z^2 for |z|<=1, plateau smoothly outside
    const zc = clamp(z, -1.12, 1.12);
    return 1 + (state.mirrorRatio - 1) * zc * zc;
  }

  function dBdz(z) {
    if (Math.abs(z) > 1.12) return 0;
    return 2 * (state.mirrorRatio - 1) * z;
  }

  function launchParticle() {
    const aRad = (state.pitchDeg * Math.PI) / 180;
    state.z = 0;
    state.vz = Math.cos(aRad); // v0 = 1
    state.vPerp = Math.sin(aRad);
    state.phi = 0;
    state.escaped = false;
    state.escapeTimer = 0;
    state.trail = [];
  }

  launchParticle();

  function renderControls() {
    if (state.mode === 'mirror') {
      shell.controlsEl.innerHTML = `
        <div class="af-sb-ctrl">
          <label>初始螺距角 α<sub>0</sub></label>
          <input type="range" data-k="pitchDeg" min="10" max="85" step="1" value="${Math.round(state.pitchDeg)}" />
          <span class="af-sb-val" data-v="pitchDeg">${Math.round(state.pitchDeg)}°</span>
        </div>
        <div class="af-sb-ctrl">
          <label>磁镜比 B<sub>max</sub>/B<sub>min</sub></label>
          <input type="range" data-k="mirrorRatio" min="1.5" max="6.0" step="0.1" value="${state.mirrorRatio.toFixed(1)}" />
          <span class="af-sb-val" data-v="mirrorRatio">${state.mirrorRatio.toFixed(1)}</span>
        </div>
        <div class="af-sb-presets">
          <button type="button" class="af-sb-btn" data-preset="trapped">稳定约束 (56°)</button>
          <button type="button" class="af-sb-btn" data-preset="edge">临界边缘 (α_c+2°)</button>
          <button type="button" class="af-sb-btn" data-preset="loss">损失锥逃逸 (22°)</button>
          <button type="button" class="af-sb-btn" data-action="launch">重新发射</button>
          <button type="button" class="af-sb-btn" data-action="toggle">${state.running ? '暂停' : '继续'}</button>
        </div>
      `;
      shell.setFormula(
        '\\mu = \\frac{m v_\\perp^2}{2B(z)} = \\mathrm{const},\\quad F_\\parallel = -\\mu\\frac{\\partial B}{\\partial z},\\quad \\alpha_c = \\arcsin\\!\\sqrt{\\frac{B_{\\min}}{B_{\\max}}}'
      );
      shell.setHint(
        '粒子逼近强场磁喉时，因磁矩 μ 守恒横向速度 v_⊥ 增大、螺旋半径收缩，轴向速度 v_∥ 减速；若 α₀ > α_c 则在磁镜点反向折返，若落入损失锥 α₀ ≤ α_c 则直接冲出磁瓶逃逸！'
      );
    } else {
      shell.controlsEl.innerHTML = `
        <div class="af-sb-ctrl">
          <label>背景磁场 B<sub>0</sub></label>
          <input type="range" data-k="bFieldT" min="0.5" max="5.0" step="0.1" value="${state.bFieldT.toFixed(1)}" />
          <span class="af-sb-val" data-v="bFieldT">${state.bFieldT.toFixed(1)} T</span>
        </div>
        <div class="af-sb-ctrl">
          <label>等离子体密度 ρ</label>
          <input type="range" data-k="densityMicro" min="0.2" max="4.0" step="0.1" value="${state.densityMicro.toFixed(1)}" />
          <span class="af-sb-val" data-v="densityMicro">${state.densityMicro.toFixed(1)} μg/m³</span>
        </div>
        <div class="af-sb-ctrl">
          <label>扰动幅度 δB/B<sub>0</sub></label>
          <input type="range" data-k="ampRatio" min="0.06" max="0.44" step="0.02" value="${state.ampRatio.toFixed(2)}" />
          <span class="af-sb-val" data-v="ampRatio">${Math.round(state.ampRatio * 100)}%</span>
        </div>
        <div class="af-sb-presets">
          <button type="button" class="af-sb-btn" data-preset="corona">日冕强场低密</button>
          <button type="button" class="af-sb-btn" data-preset="tokamak">托卡马克典型</button>
          <button type="button" class="af-sb-btn" data-preset="wind">太阳风弱场高密</button>
          <button type="button" class="af-sb-btn" data-action="pulse">激发波包脉冲</button>
          <button type="button" class="af-sb-btn" data-action="toggle">${state.running ? '暂停' : '继续'}</button>
        </div>
      `;
      shell.setFormula(
        'v_A = \\frac{B_0}{\\sqrt{\\mu_0\\rho}},\\quad \\frac{\\partial^2 \\xi_y}{\\partial t^2} = v_A^2 \\frac{\\partial^2 \\xi_y}{\\partial x^2},\\quad T_B = \\frac{B_0^2}{\\mu_0}'
      );
      shell.setHint(
        '阿尔文冻结定理：高电导率等离子体如同串在弹性琴弦（磁力线）上的珠子，磁张力 T_B = B₀²/μ₀ 提供回复力、等离子体密度 ρ 提供惯性，驱动无色散横向阿尔文波以波速 v_A 沿磁场传播。'
      );
    }
    bindControls();
  }

  function bindControls() {
    shell.controlsEl.querySelectorAll('input[type="range"]').forEach((inp) => {
      inp.addEventListener('input', () => {
        const k = inp.dataset.k;
        state[k] = parseFloat(inp.value);
        const out = shell.controlsEl.querySelector(`[data-v="${k}"]`);
        if (out) {
          if (k === 'pitchDeg') out.textContent = `${Math.round(state.pitchDeg)}°`;
          else if (k === 'mirrorRatio') out.textContent = state.mirrorRatio.toFixed(1);
          else if (k === 'bFieldT') out.textContent = `${state.bFieldT.toFixed(1)} T`;
          else if (k === 'densityMicro') out.textContent = `${state.densityMicro.toFixed(1)} μg/m³`;
          else if (k === 'ampRatio') out.textContent = `${Math.round(state.ampRatio * 100)}%`;
        }
        if (k === 'pitchDeg' || k === 'mirrorRatio') launchParticle();
        draw();
      });
    });

    shell.controlsEl.querySelectorAll('[data-preset]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const p = btn.dataset.preset;
        if (p === 'trapped') {
          state.pitchDeg = 56;
          launchParticle();
        } else if (p === 'edge') {
          state.pitchDeg = Math.min(84, Math.round(getLossConeDeg() + 2));
          launchParticle();
        } else if (p === 'loss') {
          state.pitchDeg = 22;
          launchParticle();
        } else if (p === 'corona') {
          state.bFieldT = 4.2;
          state.densityMicro = 0.4;
        } else if (p === 'tokamak') {
          state.bFieldT = 3.0;
          state.densityMicro = 1.2;
        } else if (p === 'wind') {
          state.bFieldT = 0.8;
          state.densityMicro = 3.2;
        }
        renderControls();
        draw();
      });
    });

    const launchBtn = shell.controlsEl.querySelector('[data-action="launch"]');
    if (launchBtn) {
      launchBtn.addEventListener('click', () => {
        launchParticle();
        state.running = true;
        renderControls();
        draw();
      });
    }
    const pulseBtn = shell.controlsEl.querySelector('[data-action="pulse"]');
    if (pulseBtn) {
      pulseBtn.addEventListener('click', () => {
        state.pulseActive = true;
        state.pulseX = -0.15;
        state.running = true;
      });
    }
    const toggleBtn = shell.controlsEl.querySelector('[data-action="toggle"]');
    if (toggleBtn) {
      toggleBtn.addEventListener('click', () => {
        state.running = !state.running;
        toggleBtn.textContent = state.running ? '暂停' : '继续';
      });
    }
  }

  const tabs = mountModeTabs(
    shell,
    [
      { key: 'mirror', label: '① 磁镜约束与损失锥' },
      { key: 'alfven', label: '② 磁力线冻结阿尔文波' },
    ],
    state.mode,
    (next) => {
      state.mode = next;
      renderControls();
      draw();
    }
  );

  function stepMirror(dt) {
    const a0Rad = (state.pitchDeg * Math.PI) / 180;
    const mu = 0.5 * Math.sin(a0Rad) ** 2; // mu/m with B_min=1, v0=1
    const sub = 6;
    const h = (dt * 0.95) / sub;

    if (state.escaped) {
      state.escapeTimer += dt;
      state.z += Math.sign(state.vz || 1) * dt * 1.1;
      state.phi += dt * 16 * bProfile(1.0);
      if (state.escapeTimer > 1.5 || Math.abs(state.z) > 1.55) {
        launchParticle();
      }
      return;
    }

    for (let s = 0; s < sub; s++) {
      const fz = -mu * dBdz(state.z);
      state.vz += fz * h;
      state.z += state.vz * h;
      const B = bProfile(state.z);
      state.vPerp = Math.sqrt(Math.max(0.01, 2 * mu * B));
      state.phi += h * 15 * B;
      if (Math.abs(state.z) >= 1.06) {
        state.escaped = true;
        state.escapeTimer = 0;
        break;
      }
    }

    const B = bProfile(state.z);
    // Larmor radius r_L ~ v_perp / B ~ 1 / sqrt(B)
    const rL = (0.28 * Math.sin(a0Rad)) / Math.sqrt(B);
    state.trail.push({
      z: state.z,
      x: rL * Math.cos(state.phi),
      y: rL * Math.sin(state.phi),
      B,
    });
    if (state.trail.length > 150) state.trail.shift();
  }

  function drawMirrorView(ctx, W, H, pal) {
    const pad = 10;
    const gap = 10;
    const leftW = Math.round((W - pad * 2 - gap) * 0.61);
    const rightW = W - pad * 2 - gap - leftW;
    const leftX = pad;
    const rightX = pad + leftW + gap;
    const panelH = H - pad * 2;

    const acDeg = getLossConeDeg();
    const isTrapped = state.pitchDeg > acDeg + 0.1;
    const a0Rad = (state.pitchDeg * Math.PI) / 180;
    const muNorm = 0.5 * Math.sin(a0Rad) ** 2;
    const bNow = bProfile(state.z);

    // Left Panel: 3D-Projected Magnetic Bottle + Helical Orbit
    drawPanelFrame(
      ctx,
      leftX,
      pad,
      leftW,
      panelH,
      pal,
      '三维投影磁瓶与带电粒子螺旋轨道',
      `α_c=${fmt(acDeg, 1)}°`
    );

    const cx = leftX + leftW * 0.5;
    const cy = pad + panelH * 0.52;
    const halfL = leftW * 0.37;
    const maxR = panelH * 0.31;

    ctx.save();
    // Draw pinched magnetic field lines: r(z) = r0 / sqrt(B(z)/B_min) (flux conservation!)
    const lineFracs = [-0.95, -0.58, -0.25, 0, 0.25, 0.58, 0.95];
    for (const f of lineFracs) {
      ctx.beginPath();
      for (let i = 0; i <= 50; i++) {
        const z = -1.12 + (2.24 * i) / 50;
        const r = (f * maxR) / Math.sqrt(bProfile(z));
        const sx = cx + z * halfL;
        const sy = cy + r;
        if (i === 0) ctx.moveTo(sx, sy);
        else ctx.lineTo(sx, sy);
      }
      ctx.strokeStyle = pal.isDark ? 'rgba(56,189,248,0.28)' : 'rgba(14,116,144,0.26)';
      ctx.lineWidth = f === 0 ? 1.0 : 1.35;
      ctx.stroke();
    }

    // Mirror throat coils at z = -1 and z = +1
    const throatR = maxR / Math.sqrt(state.mirrorRatio);
    for (const sgn of [-1, 1]) {
      const tx = cx + sgn * halfL;
      ctx.strokeStyle = pal.amber;
      ctx.lineWidth = 3.4;
      ctx.beginPath();
      ctx.ellipse(tx, cy, 8, throatR + 10, 0, 0, Math.PI * 2);
      ctx.stroke();

      ctx.font = `600 10.5px ${FONT_SANS}`;
      ctx.fillStyle = pal.amber;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'bottom';
      ctx.fillText('强场喉口 B_max', tx, cy - throatR - 14);
    }

    // Midplane B_min label
    ctx.font = `500 10.5px ${FONT_MONO}`;
    ctx.fillStyle = pal.ink3;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillText('弱场中面 B_min', cx, cy + maxR + 6);

    // Mirror bounce planes if trapped
    if (isTrapped) {
      const zm = Math.sqrt(clamp((1 / Math.sin(a0Rad) ** 2 - 1) / (state.mirrorRatio - 1), 0, 1));
      ctx.strokeStyle = pal.emerald;
      ctx.lineWidth = 1.2;
      ctx.setLineDash([3, 3]);
      for (const sgn of [-1, 1]) {
        const mx = cx + sgn * zm * halfL;
        const mr = maxR / Math.sqrt(bProfile(zm));
        ctx.beginPath();
        ctx.moveTo(mx, cy - mr);
        ctx.lineTo(mx, cy + mr);
        ctx.stroke();
      }
      ctx.setLineDash([]);
    }

    // Helical particle trail (3D perspective hint: x -> slight horizontal & depth)
    if (state.trail.length > 1) {
      for (let i = 1; i < state.trail.length; i++) {
        const p0 = state.trail[i - 1];
        const p1 = state.trail[i];
        const sx0 = cx + p0.z * halfL + p0.x * 16;
        const sy0 = cy + p0.y * maxR * 1.15;
        const sx1 = cx + p1.z * halfL + p1.x * 16;
        const sy1 = cy + p1.y * maxR * 1.15;
        ctx.strokeStyle = isTrapped ? pal.emerald : pal.crimson;
        ctx.globalAlpha = (i / state.trail.length) * 0.9;
        ctx.lineWidth = 2.0;
        ctx.beginPath();
        ctx.moveTo(sx0, sy0);
        ctx.lineTo(sx1, sy1);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }

    // Current particle dot
    const rLNow = (0.28 * Math.sin(a0Rad)) / Math.sqrt(bNow);
    const pxNow = cx + state.z * halfL + rLNow * Math.cos(state.phi) * 16;
    const pyNow = cy + rLNow * Math.sin(state.phi) * maxR * 1.15;
    ctx.fillStyle = isTrapped ? pal.emeraldSoft : pal.crimsonSoft;
    ctx.beginPath();
    ctx.arc(pxNow, pyNow, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = isTrapped ? pal.emerald : pal.crimson;
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(pxNow, pyNow, 4.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    drawPill(
      ctx,
      isTrapped ? `磁镜稳定约束 (α₀=${Math.round(state.pitchDeg)}° > α_c)` : `落入损失锥！粒子从磁喉逃逸 (α₀ ≤ α_c)`,
      cx,
      pad + panelH - 15,
      {
        bg: isTrapped ? pal.emeraldSoft : pal.crimsonSoft,
        border: isTrapped ? pal.emerald : pal.crimson,
        color: isTrapped ? pal.emerald : pal.crimson,
      }
    );
    ctx.restore();

    // Right Panel split: Top = Velocity-Space Loss Cone, Bottom = B(z) & Adiabatic Invariant mu
    const topH = Math.round((panelH - gap) * 0.56);
    const botH = panelH - gap - topH;
    const botY = pad + topH + gap;

    drawPanelFrame(ctx, rightX, pad, rightW, topH, pal, '速度空间损失锥 (v_∥, v_⊥)', '');
    const vcx = rightX + rightW * 0.5;
    const vcy = pad + topH - 22;
    const vR = Math.min(rightW * 0.41, topH - 52);
    const acRad = (acDeg * Math.PI) / 180;

    ctx.save();
    // Trapped semicircle (emerald soft)
    ctx.beginPath();
    ctx.moveTo(vcx, vcy);
    ctx.arc(vcx, vcy, vR, Math.PI + acRad, 2 * Math.PI - acRad);
    ctx.closePath();
    ctx.fillStyle = pal.emeraldSoft;
    ctx.fill();

    // Left & Right Loss Cone wedges (crimson soft)
    ctx.beginPath();
    ctx.moveTo(vcx, vcy);
    ctx.arc(vcx, vcy, vR, Math.PI, Math.PI + acRad);
    ctx.closePath();
    ctx.fillStyle = pal.crimsonSoft;
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(vcx, vcy);
    ctx.arc(vcx, vcy, vR, 2 * Math.PI - acRad, 2 * Math.PI);
    ctx.closePath();
    ctx.fill();

    // Constant energy semicircle outline
    ctx.strokeStyle = pal.axis;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(vcx, vcy, vR, Math.PI, 2 * Math.PI);
    ctx.stroke();

    // Axes & Loss cone boundary rays
    ctx.beginPath();
    ctx.moveTo(vcx - vR - 6, vcy);
    ctx.lineTo(vcx + vR + 6, vcy);
    ctx.moveTo(vcx, vcy);
    ctx.lineTo(vcx, vcy - vR - 6);
    ctx.stroke();

    ctx.strokeStyle = pal.crimson;
    ctx.setLineDash([3, 3]);
    for (const sgn of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(vcx, vcy);
      ctx.lineTo(vcx + sgn * Math.cos(acRad) * vR, vcy - Math.sin(acRad) * vR);
      ctx.stroke();
    }
    ctx.setLineDash([]);

    // Current velocity vector (vz, vPerp)
    const vxEnd = vcx + clamp(state.vz, -1, 1) * vR;
    const vyEnd = vcy - clamp(state.vPerp, 0, 1) * vR;
    drawArrow(ctx, vcx, vcy, vxEnd, vyEnd, isTrapped ? pal.emerald : pal.crimson, 2.3, 7);

    ctx.font = `600 10.5px ${FONT_MONO}`;
    ctx.fillStyle = pal.ink3;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillText('v_∥', vcx + vR - 4, vcy + 4);
    ctx.fillStyle = pal.crimson;
    ctx.fillText('损失锥', vcx - vR * 0.65, vcy - 14);
    ctx.restore();

    // Right Bottom: B(z) curve & mu constancy bar
    drawPanelFrame(ctx, rightX, botY, rightW, botH, pal, '磁场剖面 B(z) & 绝热不变量 μ', `μ=${fmt(muNorm, 3)}`);
    const bx = rightX + 28;
    const by = botY + 26;
    const bw = Math.max(60, rightW - 40);
    const bh = Math.max(36, botH - 42);

    ctx.save();
    ctx.strokeStyle = pal.axis;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(bx, by);
    ctx.lineTo(bx, by + bh);
    ctx.lineTo(bx + bw, by + bh);
    ctx.stroke();

    ctx.strokeStyle = pal.accent;
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    for (let i = 0; i <= 60; i++) {
      const z = -1 + (2 * i) / 60;
      const b = bProfile(z);
      const sx = bx + ((z + 1) / 2) * bw;
      const sy = by + bh - clamp((b - 0.8) / (state.mirrorRatio + 0.3), 0, 1) * bh;
      if (i === 0) ctx.moveTo(sx, sy);
      else ctx.lineTo(sx, sy);
    }
    ctx.stroke();

    // Current particle z position on B(z)
    const cz = clamp(state.z, -1, 1);
    const cxB = bx + ((cz + 1) / 2) * bw;
    const cyB = by + bh - clamp((bProfile(cz) - 0.8) / (state.mirrorRatio + 0.3), 0, 1) * bh;
    ctx.fillStyle = isTrapped ? pal.emerald : pal.crimson;
    ctx.beginPath();
    ctx.arc(cxB, cyB, 4.2, 0, Math.PI * 2);
    ctx.fill();

    ctx.font = `500 10.5px ${FONT_MONO}`;
    ctx.fillStyle = pal.ink3;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillText('-L', bx, by + bh + 3);
    ctx.fillText('0', bx + bw * 0.5, by + bh + 3);
    ctx.fillText('+L', bx + bw, by + bh + 3);
    ctx.restore();

    setShellMetrics(shell, [
      { label: '初始螺距角 α₀', value: `${Math.round(state.pitchDeg)}°`, tone: 'accent' },
      { label: '临界损失锥 α_c', value: `${fmt(acDeg, 1)}°`, tone: 'amber' },
      { label: '磁矩不变量 μ/E', value: fmt(muNorm * 2, 3), tone: 'emerald' },
      { label: '约束状态', value: isTrapped ? '磁镜反射约束' : '损失锥逃逸', tone: isTrapped ? 'emerald' : 'crimson' },
    ]);
  }

  function drawAlfvenView(ctx, W, H, pal) {
    const pad = 10;
    const gap = 10;
    const leftW = Math.round((W - pad * 2 - gap) * 0.64);
    const rightW = W - pad * 2 - gap - leftW;
    const leftX = pad;
    const rightX = pad + leftW + gap;
    const panelH = H - pad * 2;

    const rhoSI = state.densityMicro * 1e-6;
    const vA = state.bFieldT / Math.sqrt(MU0 * rhoSI); // m/s
    const vAKms = vA / 1000;
    const tension = (state.bFieldT * state.bFieldT) / MU0; // Pa = N/m^2

    // Visual wave speed proportional to vA
    const vVis = clamp(vAKms / 1800, 0.35, 3.2);

    // Left Panel: Frozen-in magnetic field lines + transverse Alfvén wave
    drawPanelFrame(
      ctx,
      leftX,
      pad,
      leftW,
      panelH,
      pal,
      '磁力线冻结横向阿尔文波 (v_A 沿 B₀ 传播)',
      `v_A=${fmt(vAKms, 0)} km/s`
    );

    const sx0 = leftX + 20;
    const sw = leftW - 40;
    const syTop = pad + 42;
    const sh = panelH - 74;
    const nLines = 5;
    const kWave = 2 * Math.PI * 2.0; // 2 wavelengths across view
    const maxDisp = sh * 0.14 * (state.ampRatio / 0.24);

    function waveDisp(u) {
      let disp = Math.sin(kWave * u - state.time * 3.0 * vVis) * maxDisp;
      if (state.pulseActive) {
        const du = u - state.pulseX;
        disp += Math.exp(-(du * du) / 0.008) * Math.cos(du * 26) * maxDisp * 1.15;
      }
      return disp;
    }

    function waveVel(u) {
      // d(disp)/dt ~ -omega * cos(kx - wt)
      return -Math.cos(kWave * u - state.time * 3.0 * vVis);
    }

    ctx.save();
    // Background B0 direction indicator at top
    drawArrow(ctx, sx0 + 4, pad + 32, sx0 + 76, pad + 32, pal.ink3, 1.6, 6);
    ctx.font = `600 10.5px ${FONT_SANS}`;
    ctx.fillStyle = pal.ink3;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText('背景磁场 B₀ & 波传播方向 v_A →', sx0 + 82, pad + 32);

    for (let ln = 0; ln < nLines; ln++) {
      const baseY = syTop + ((ln + 0.5) / nLines) * sh;
      // Undulating magnetic field line
      ctx.strokeStyle = ln === 2 ? pal.accent : pal.isDark ? 'rgba(56,189,248,0.45)' : 'rgba(14,116,144,0.42)';
      ctx.lineWidth = ln === 2 ? 2.5 : 1.6;
      ctx.beginPath();
      const segs = 90;
      for (let i = 0; i <= segs; i++) {
        const u = i / segs;
        const xx = sx0 + u * sw;
        const yy = baseY + waveDisp(u);
        if (i === 0) ctx.moveTo(xx, yy);
        else ctx.lineTo(xx, yy);
      }
      ctx.stroke();

      // Frozen-in plasma beads locked onto each field line (only move vertically!)
      const nBeads = 9;
      for (let b = 0; b < nBeads; b++) {
        const u = (b + 0.5) / nBeads;
        const bx = sx0 + u * sw;
        const by = baseY + waveDisp(u);
        ctx.fillStyle = ln === 2 ? pal.amber : pal.emerald;
        ctx.beginPath();
        ctx.arc(bx, by, ln === 2 ? 4.4 : 3.2, 0, Math.PI * 2);
        ctx.fill();

        // Draw transverse velocity arrows on central line
        if (ln === 2 && b % 2 === 1) {
          const vy = waveVel(u) * 20 * clamp(state.ampRatio / 0.24, 0.5, 1.5);
          if (Math.abs(vy) > 4) {
            drawArrow(ctx, bx, by, bx, by + vy, pal.crimson, 1.7, 5);
          }
        }
      }
    }

    // Legend at bottom of left panel
    ctx.font = `600 10.5px ${FONT_SANS}`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = pal.amber;
    ctx.fillText('● 冻结等离子体元 (仅横向振动)', leftX + 14, pad + panelH - 13);
    ctx.fillStyle = pal.crimson;
    ctx.fillText('↕ 横向速度 δv', leftX + leftW - 110, pad + panelH - 13);
    ctx.restore();

    // Right Panel: Alfvén Speed Scaling v_A(B, rho)
    drawPanelFrame(ctx, rightX, pad, rightW, panelH, pal, '阿尔文波速标度 v_A(B₀)', '10³ km/s');
    const px = rightX + 36;
    const py = pad + 34;
    const pw = Math.max(70, rightW - 50);
    const ph = Math.max(80, panelH - 72);

    const vMaxPlot = 9000; // km/s
    const mapB = (b) => px + ((b - 0.5) / 4.5) * pw;
    const mapV = (vk) => py + ph - clamp(vk / vMaxPlot, 0, 1) * ph;

    ctx.save();
    ctx.strokeStyle = pal.grid;
    ctx.lineWidth = 1;
    for (const vt of [2000, 4000, 6000, 8000]) {
      const yy = mapV(vt);
      ctx.beginPath();
      ctx.moveTo(px, yy);
      ctx.lineTo(px + pw, yy);
      ctx.stroke();
    }
    ctx.strokeStyle = pal.axis;
    ctx.beginPath();
    ctx.moveTo(px, py);
    ctx.lineTo(px, py + ph);
    ctx.lineTo(px + pw, py + ph);
    ctx.stroke();

    // Reference low/high density lines + current density line
    for (const [rhoRef, col, dash] of [
      [0.4, pal.ink3, true],
      [3.0, pal.ink3, true],
      [state.densityMicro, pal.accent, false],
    ]) {
      ctx.strokeStyle = col;
      ctx.lineWidth = dash ? 1.2 : 2.5;
      ctx.setLineDash(dash ? [4, 3] : []);
      ctx.beginPath();
      for (let i = 0; i <= 50; i++) {
        const b = 0.5 + (4.5 * i) / 50;
        const vk = b / Math.sqrt(MU0 * rhoRef * 1e-6) / 1000;
        const sx = mapB(b);
        const sy = mapV(vk);
        if (i === 0) ctx.moveTo(sx, sy);
        else ctx.lineTo(sx, sy);
      }
      ctx.stroke();
    }
    ctx.setLineDash([]);

    // Operating dot
    const curX = mapB(state.bFieldT);
    const curY = mapV(vAKms);
    ctx.fillStyle = pal.crimsonSoft;
    ctx.beginPath();
    ctx.arc(curX, curY, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = pal.crimson;
    ctx.beginPath();
    ctx.arc(curX, curY, 4.5, 0, Math.PI * 2);
    ctx.fill();

    // Labels
    ctx.font = `500 10.5px ${FONT_MONO}`;
    ctx.fillStyle = pal.ink3;
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    ctx.fillText('8', px - 5, mapV(8000));
    ctx.fillText('4', px - 5, mapV(4000));
    ctx.fillText('0', px - 5, py + ph);

    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillText('1T', mapB(1), py + ph + 5);
    ctx.fillText('3T', mapB(3), py + ph + 5);
    ctx.fillText('5T', mapB(5), py + ph + 5);

    drawPill(ctx, `磁张力 ${fmt(tension / 1e6, 2)} MPa`, rightX + rightW * 0.5, pad + panelH - 14, {
      bg: pal.accentSoft,
      border: pal.accent,
      color: pal.accent,
    });
    ctx.restore();

    const pMag = tension * 0.5;
    setShellMetrics(shell, [
      { label: '阿尔文波速 v_A', value: `${fmt(vAKms, 1)} km/s (${fmt((vA / 3e8) * 100, 2)}% c)`, tone: 'accent' },
      { label: '磁张力 B₀²/μ₀', value: `${fmt(tension / 1e6, 2)} MPa`, tone: 'amber' },
      { label: '磁压 P_B', value: `${fmt(pMag / 1e6, 2)} MPa`, tone: 'emerald' },
      { label: '横向扰动 δv', value: `${fmt(vAKms * state.ampRatio, 1)} km/s`, tone: 'crimson' },
    ]);
  }

  function draw() {
    const { ctx, width: W, height: H } = setupCanvasContext(shell.canvas);
    const pal = readThemePalette();
    ctx.fillStyle = pal.bg;
    ctx.fillRect(0, 0, W, H);
    if (state.mode === 'mirror') drawMirrorView(ctx, W, H, pal);
    else drawAlfvenView(ctx, W, H, pal);
  }

  renderControls();
  let disposed = false;
  let rafId = 0;
  let lastTs = performance.now();
  function loop(ts) {
    if (disposed) return;
    const dt = clamp((ts - lastTs) / 1000, 0, 0.05);
    lastTs = ts;
    if (state.running) {
      state.time += dt;
      if (state.mode === 'mirror') {
        stepMirror(dt);
      } else if (state.pulseActive) {
        const rhoSI = state.densityMicro * 1e-6;
        const vAKms = state.bFieldT / Math.sqrt(MU0 * rhoSI) / 1000;
        const vVis = clamp(vAKms / 1800, 0.35, 3.2);
        state.pulseX += dt * 0.38 * vVis;
        if (state.pulseX > 1.35) state.pulseActive = false;
      }
      draw();
    }
    rafId = requestAnimationFrame(loop);
  }

  const unbind = bindThemeAndResize(containerEl, draw);
  draw();
  rafId = requestAnimationFrame(loop);

  return () => {
    disposed = true;
    cancelAnimationFrame(rafId);
    tabs.destroy();
    unbind();
  };
}

// ============================================================================
// Export Registry — 8 Frontier Physics Interactive Simulation Labs
// ============================================================================
export const EXT_FRONTIER_LABS = {
  mott_spintronics: {
    title: '实时仿真 · 莫特绝缘体与 GMR 自旋阀',
    badge: 'CND-05 · 莫特绝缘体 / GMR 自旋阀',
    mount: mountMottSpintronicsLab,
  },
  feynman_path_qft: {
    title: '实时仿真 · 费曼路径积分与驻相干涉',
    badge: 'PRT-02 · 费曼路径积分 / 驻相干涉',
    mount: mountFeynmanPathQftLab,
  },
  higgs_mexican_hat: {
    title: '实时仿真 · 希格斯机制与墨西哥草帽势',
    badge: 'PRT-03 · 希格斯机制 / 墨西哥草帽势',
    mount: mountHiggsMexicanHatLab,
  },
  wu_parity_neutrino: {
    title: '实时仿真 · 宇称破缺与三代中微子振荡',
    badge: 'PRT-04 · 宇称破缺 / 中微子振荡',
    mount: mountWuParityNeutrinoLab,
  },
  qcd_running_rg: {
    title: '实时仿真 · QCD 夸克禁闭与重整化群跑动耦合',
    badge: 'PRT-05 · QCD 夸克禁闭 / 重整化群流',
    mount: mountQcdRunningRgLab,
  },
  stellar_chandrasekhar: {
    title: '实时仿真 · 简并压与钱德拉塞卡极限',
    badge: 'AST-02 · 简并压 / 钱德拉塞卡极限',
    mount: mountStellarChandrasekharLab,
  },
  friedmann_cosmos: {
    title: '实时仿真 · 弗里德曼方程与暗能量宇宙膨胀',
    badge: 'AST-03 · 弗里德曼方程 / 暗能量膨胀',
    mount: mountFriedmannCosmosLab,
  },
  mhd_alfven_mirror: {
    title: '实时仿真 · 磁镜约束与阿尔文波',
    badge: 'AST-04 · 磁镜约束 / 阿尔文波',
    mount: mountMhdAlfvenMirrorLab,
  },
};
