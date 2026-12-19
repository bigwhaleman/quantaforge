// 格物天枢 · QuantaForge V2.0 — 7 Extended Classical / EM / Statistical / Nonlinear Interactive Physics Labs
// Covers: Newton Collision & Kepler Area Law, Euler Rigid Body (Dzhanibekov Effect),
// Aharonov-Bohm Topological Phase, Laser Cavity & Threshold, Langevin Brownian FDT,
// Quantum Statistics (BEC / Fermi Sea / Planck Blackbody), KdV 2-Soliton & Turing Patterns.

import {
  createLabShell,
  readThemePalette,
  setupCanvasContext,
  bindThemeAndResize,
  mulberry32,
  gaussianNoise,
} from './lab-kit.js';

function clamp(v, lo, hi) {
  return Math.max(lo, Math.min(hi, v));
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function renderMetrics(shell, items) {
  if (!shell || !shell.metricsEl) return;
  shell.metricsEl.innerHTML = items
    .map(
      ({ label, value, tone = '' }) =>
        `<span class="af-sb-metric${tone ? ` af-sb-metric--${tone}` : ''}">${label}<strong>${value}</strong></span>`
    )
    .join('');
}

function drawArrow(ctx, x1, y1, x2, y2, color, headLen = 7, lw = 2) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy);
  if (len < 1e-3) return;
  const ang = Math.atan2(dy, dx);
  const hl = Math.min(headLen, len * 0.48);
  ctx.save();
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = lw;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x2, y2);
  ctx.lineTo(x2 - hl * Math.cos(ang - 0.42), y2 - hl * Math.sin(ang - 0.42));
  ctx.lineTo(x2 - hl * Math.cos(ang + 0.42), y2 - hl * Math.sin(ang + 0.42));
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawRoundRect(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w * 0.5, h * 0.5);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.lineTo(x + w - rad, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
  ctx.lineTo(x + w, y + h - rad);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
  ctx.lineTo(x + rad, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
  ctx.lineTo(x, y + rad);
  ctx.quadraticCurveTo(x, y, x + rad, y);
  ctx.closePath();
}

function blackbodyRGB(tempK) {
  const t = clamp(tempK, 1000, 14000) / 100;
  let r;
  let g;
  let b;
  if (t <= 66) {
    r = 255;
    g = 99.4708025861 * Math.log(Math.max(1, t)) - 161.1195681661;
    b = t <= 19 ? 0 : 138.5177312231 * Math.log(t - 10) - 305.0447927307;
  } else {
    r = 329.698727446 * Math.pow(t - 60, -0.1332047592);
    g = 288.1221695283 * Math.pow(t - 60, -0.0755148492);
    b = 255;
  }
  return [
    Math.round(clamp(r, 0, 255)),
    Math.round(clamp(g, 0, 255)),
    Math.round(clamp(b, 0, 255)),
  ];
}

function wavelengthToRGB(nm) {
  let r = 0;
  let g = 0;
  let b = 0;
  if (nm >= 380 && nm < 440) {
    r = -(nm - 440) / 60;
    b = 1;
  } else if (nm >= 440 && nm < 490) {
    g = (nm - 440) / 50;
    b = 1;
  } else if (nm >= 490 && nm < 510) {
    g = 1;
    b = -(nm - 510) / 20;
  } else if (nm >= 510 && nm < 580) {
    r = (nm - 510) / 70;
    g = 1;
  } else if (nm >= 580 && nm < 645) {
    r = 1;
    g = -(nm - 645) / 65;
  } else if (nm >= 645 && nm <= 760) {
    r = 1;
  }
  let factor = 0;
  if (nm >= 380 && nm < 420) factor = 0.3 + (0.7 * (nm - 380)) / 40;
  else if (nm >= 420 && nm <= 700) factor = 1.0;
  else if (nm > 700 && nm <= 760) factor = 0.3 + (0.7 * (760 - nm)) / 60;
  return [
    Math.round(255 * Math.pow(r * factor, 0.85)),
    Math.round(255 * Math.pow(g * factor, 0.85)),
    Math.round(255 * Math.pow(b * factor, 0.85)),
  ];
}

// ============================================================================
// 1. newton_collision — 二维动量守恒碰撞与开普勒面积律
// ============================================================================
function mountNewtonCollision(containerEl) {
  const FORMULA_COLLISION =
    'm_1\\vec{v}_1 + m_2\\vec{v}_2 = \\vec{P}_0,\\quad \\Delta K = \\tfrac{1}{2}\\mu(1-e^2)(\\vec{v}_{\\text{rel}}\\cdot\\hat{n})^2';
  const FORMULA_KEPLER =
    'r(\\theta)=\\frac{a(1-\\varepsilon^2)}{1+\\varepsilon\\cos\\theta},\\quad \\frac{dA}{dt}=\\frac{L}{2m}=\\text{const}';

  const shell = createLabShell(containerEl, {
    title: '二维动量守恒碰撞与开普勒面积律',
    badge: 'MEC-01 · 碰撞守恒 / 开普勒面积律',
    formula: FORMULA_COLLISION,
    hint: '切换「二维碰撞」与「开普勒轨道」：碰撞中无论恢复系数 e 取何值，总动量矢量 P₁+P₂ 严格守恒而动能仅在 e=1 守恒；开普勒椭圆中近日点快、远日点慢，等时间扫掠扇形面积 dA/dt 恒定。',
  });

  let mode = 'collision'; // 'collision' | 'kepler'
  let massRatio = 1.5; // m2 / m1
  let restitution = 0.85; // e
  let impactB = 0.42; // b / (R1 + R2)
  let ecc = 0.56; // eccentricity
  let paused = false;

  // Collision state in normalized arena coords x in [-1.5, 1.5], y in [-1.0, 1.0]
  const m1 = 1.0;
  const v0 = 1.18;
  const R1 = 0.105;
  let b1 = { x: -1.1, y: 0, vx: v0, vy: 0 };
  let b2 = { x: 0.08, y: 0, vx: 0, vy: 0 };
  let collided = false;
  let impactFlash = 0;
  let impactPt = { x: 0, y: 0 };
  let postTimer = 0;
  let K0 = 0.5 * m1 * v0 * v0;
  const trail1 = [];
  const trail2 = [];
  const trailCM = [];

  // Kepler state
  const aOrb = 1.0;
  const muGrav = 1.0;
  let meanAnomaly = 0.15;
  let keplerT = 0;
  const keplerHist = [];

  function radius2() {
    return R1 * Math.pow(massRatio, 1 / 3);
  }

  function resetCollision() {
    const r2 = radius2();
    const yOff = impactB * (R1 + r2);
    b1 = { x: -1.18, y: yOff, vx: v0, vy: 0 };
    b2 = { x: 0.05, y: 0, vx: 0, vy: 0 };
    collided = false;
    impactFlash = 0;
    postTimer = 0;
    K0 = 0.5 * m1 * v0 * v0;
    trail1.length = 0;
    trail2.length = 0;
    trailCM.length = 0;
  }

  function resetKepler() {
    meanAnomaly = 0.0;
    keplerT = 0;
    keplerHist.length = 0;
  }

  function solveKeplerE(M, e) {
    let E = M + e * Math.sin(M);
    for (let i = 0; i < 10; i += 1) {
      const f = E - e * Math.sin(E) - M;
      const fp = 1 - e * Math.cos(E);
      const d = f / fp;
      E -= d;
      if (Math.abs(d) < 1e-11) break;
    }
    return E;
  }

  function keplerPosFromM(M, e) {
    const E = solveKeplerE(M, e);
    const cosE = Math.cos(E);
    const sinE = Math.sin(E);
    const sq = Math.sqrt(Math.max(1e-6, 1 - e * e));
    // Focus F1 at origin (0, 0), perihelion at (+a(1-e), 0)
    const x = aOrb * (cosE - e);
    const y = aOrb * sq * sinE;
    const r = aOrb * (1 - e * cosE);
    const n = Math.sqrt(muGrav / (aOrb * aOrb * aOrb));
    const edot = n / Math.max(1e-6, 1 - e * cosE);
    const vx = -aOrb * sinE * edot;
    const vy = aOrb * sq * cosE * edot;
    return { x, y, r, vx, vy, speed: Math.hypot(vx, vy), E };
  }

  shell.controlsEl.innerHTML = `
    <div class="af-sb-presets">
      <button type="button" class="af-sb-btn is-active" data-mode="collision">二维碰撞</button>
      <button type="button" class="af-sb-btn" data-mode="kepler">开普勒轨道</button>
    </div>
    <div class="af-sb-ctrl" data-grp="collision">
      <label>质量比 m₂/m₁</label>
      <input type="range" min="0.30" max="3.50" step="0.05" value="${massRatio}" data-c="m2">
      <span class="af-sb-val" data-v="m2">${massRatio.toFixed(2)}</span>
    </div>
    <div class="af-sb-ctrl" data-grp="collision">
      <label>恢复系数 e</label>
      <input type="range" min="0.00" max="1.00" step="0.02" value="${restitution}" data-c="e">
      <span class="af-sb-val" data-v="e">${restitution.toFixed(2)}</span>
    </div>
    <div class="af-sb-ctrl" data-grp="collision">
      <label>瞄准距 b</label>
      <input type="range" min="-0.85" max="0.85" step="0.02" value="${impactB}" data-c="b">
      <span class="af-sb-val" data-v="b">${impactB.toFixed(2)}</span>
    </div>
    <div class="af-sb-ctrl" data-grp="kepler" style="display:none">
      <label>偏心率 ε</label>
      <input type="range" min="0.00" max="0.82" step="0.01" value="${ecc}" data-c="ecc">
      <span class="af-sb-val" data-v="ecc">${ecc.toFixed(2)}</span>
    </div>
    <div class="af-sb-presets">
      <button type="button" class="af-sb-btn" data-c="reset">重置</button>
      <button type="button" class="af-sb-btn" data-c="pause">暂停</button>
    </div>
  `;

  function updateControlVisibility() {
    shell.controlsEl.querySelectorAll('[data-grp="collision"]').forEach((el) => {
      el.style.display = mode === 'collision' ? '' : 'none';
    });
    shell.controlsEl.querySelectorAll('[data-grp="kepler"]').forEach((el) => {
      el.style.display = mode === 'kepler' ? '' : 'none';
    });
    shell.setFormula(mode === 'collision' ? FORMULA_COLLISION : FORMULA_KEPLER);
  }

  function stepCollision(dt) {
    const sub = 6;
    const h = dt / sub;
    const r2 = radius2();
    const minDist = R1 + r2;

    for (let s = 0; s < sub; s += 1) {
      b1.x += b1.vx * h;
      b1.y += b1.vy * h;
      b2.x += b2.vx * h;
      b2.y += b2.vy * h;

      const dx = b2.x - b1.x;
      const dy = b2.y - b1.y;
      const dist = Math.hypot(dx, dy);
      if (dist <= minDist && dist > 1e-6) {
        const nx = dx / dist;
        const ny = dy / dist;
        const vn = (b1.vx - b2.vx) * nx + (b1.vy - b2.vy) * ny;
        if (vn > 0) {
          const j = ((1 + restitution) * vn) / (1 / m1 + 1 / massRatio);
          b1.vx -= (j / m1) * nx;
          b1.vy -= (j / m1) * ny;
          b2.vx += (j / massRatio) * nx;
          b2.vy += (j / massRatio) * ny;
          collided = true;
          impactFlash = 1.0;
          impactPt = { x: b1.x + nx * R1, y: b1.y + ny * R1 };
        }
        const overlap = minDist - dist;
        const invSum = 1 / m1 + 1 / massRatio;
        b1.x -= nx * overlap * ((1 / m1) / invSum);
        b1.y -= ny * overlap * ((1 / m1) / invSum);
        b2.x += nx * overlap * ((1 / massRatio) / invSum);
        b2.y += ny * overlap * ((1 / massRatio) / invSum);
      }
    }

    if (impactFlash > 0) impactFlash = Math.max(0, impactFlash - dt * 1.8);
    const cmx = (m1 * b1.x + massRatio * b2.x) / (m1 + massRatio);
    const cmy = (m1 * b1.y + massRatio * b2.y) / (m1 + massRatio);
    trail1.push([b1.x, b1.y]);
    trail2.push([b2.x, b2.y]);
    trailCM.push([cmx, cmy]);
    if (trail1.length > 160) {
      trail1.shift();
      trail2.shift();
      trailCM.shift();
    }

    if (collided) postTimer += dt;
    const out =
      Math.abs(b1.x) > 1.75 ||
      Math.abs(b1.y) > 1.25 ||
      Math.abs(b2.x) > 1.75 ||
      Math.abs(b2.y) > 1.25;
    if ((collided && postTimer > 2.3) || out) {
      resetCollision();
    }
  }

  function stepKepler(dt) {
    const omegaM = 0.85; // rad/s of mean anomaly
    meanAnomaly = (meanAnomaly + omegaM * dt) % (Math.PI * 2);
    keplerT += dt;
    const st = keplerPosFromM(meanAnomaly, ecc);
    keplerHist.push({ M: meanAnomaly, r: st.r, v: st.speed });
    if (keplerHist.length > 180) keplerHist.shift();
  }

  function drawCollision(ctx, width, height, pal) {
    const splitX = Math.round(width * 0.58);
    ctx.strokeStyle = pal.grid;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(splitX, 10);
    ctx.lineTo(splitX, height - 10);
    ctx.stroke();

    // Arena transform
    const arenaCX = splitX * 0.5;
    const arenaCY = height * 0.53;
    const scale = Math.min((splitX - 28) / 3.1, (height - 46) / 2.1);
    const toX = (x) => arenaCX + x * scale;
    const toY = (y) => arenaCY - y * scale;

    // Subtle coordinate grid in arena
    ctx.strokeStyle = pal.grid;
    ctx.lineWidth = 1;
    for (let gx = -1; gx <= 1; gx += 0.5) {
      ctx.beginPath();
      ctx.moveTo(toX(gx), 26);
      ctx.lineTo(toX(gx), height - 14);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(14, arenaCY);
    ctx.lineTo(splitX - 14, arenaCY);
    ctx.stroke();

    // Impact parameter guide line
    const r2 = radius2();
    const yOff = impactB * (R1 + r2);
    if (!collided && Math.abs(impactB) > 0.03) {
      ctx.save();
      ctx.setLineDash([4, 3]);
      ctx.strokeStyle = pal.amber;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(toX(-1.35), toY(yOff));
      ctx.lineTo(toX(0.25), toY(yOff));
      ctx.stroke();
      ctx.restore();
      const bx = toX(-0.55);
      drawArrow(ctx, bx, toY(0), bx, toY(yOff), pal.amber, 5, 1.3);
      ctx.fillStyle = pal.amber;
      ctx.font = '600 10.5px ui-monospace, monospace';
      ctx.textAlign = 'left';
      ctx.fillText(`b=${impactB.toFixed(2)}`, bx + 5, toY(yOff * 0.5) + 4);
    }

    // Trails
    const drawTrail = (arr, color, dashed = false) => {
      if (arr.length < 2) return;
      ctx.save();
      if (dashed) ctx.setLineDash([3, 3]);
      ctx.strokeStyle = color;
      ctx.lineWidth = dashed ? 1.3 : 2.0;
      ctx.globalAlpha = dashed ? 0.65 : 0.7;
      ctx.beginPath();
      for (let i = 0; i < arr.length; i += 1) {
        const px = toX(arr[i][0]);
        const py = toY(arr[i][1]);
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
      ctx.restore();
    };
    drawTrail(trailCM, pal.emerald, true);
    drawTrail(trail1, pal.accent);
    drawTrail(trail2, pal.crimson);

    // Impact flash
    if (impactFlash > 0.01) {
      ctx.save();
      ctx.strokeStyle = pal.amber;
      ctx.globalAlpha = impactFlash * 0.85;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(toX(impactPt.x), toY(impactPt.y), (1.3 - impactFlash) * 26 + 5, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Center of mass marker
    const cmx = (m1 * b1.x + massRatio * b2.x) / (m1 + massRatio);
    const cmy = (m1 * b1.y + massRatio * b2.y) / (m1 + massRatio);
    const cmpx = toX(cmx);
    const cmpy = toY(cmy);
    ctx.strokeStyle = pal.emerald;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(cmpx - 5, cmpy);
    ctx.lineTo(cmpx + 5, cmpy);
    ctx.moveTo(cmpx, cmpy - 5);
    ctx.lineTo(cmpx, cmpy + 5);
    ctx.stroke();

    // Spheres
    const drawBall = (b, rad, fill, label) => {
      const px = toX(b.x);
      const py = toY(b.y);
      const pr = rad * scale;
      ctx.fillStyle = fill;
      ctx.beginPath();
      ctx.arc(px, py, pr, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = pal.bg;
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.fillStyle = pal.bg;
      ctx.font = '700 10.5px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(label, px, py + 3.8);
      // Velocity vector
      const vScale = 0.34 * scale;
      if (Math.hypot(b.vx, b.vy) > 0.04) {
        drawArrow(ctx, px, py, px + b.vx * vScale, py - b.vy * vScale, fill, 6, 1.9);
      }
    };
    drawBall(b1, R1, pal.accent, 'm₁');
    drawBall(b2, r2, pal.crimson, 'm₂');

    ctx.fillStyle = pal.ink2;
    ctx.font = '600 11px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('二维散射碰撞与质心轨迹 (+)', 12, 17);

    // ---- RIGHT PANEL: Top Momentum Vector Diagram + Bottom Kinetic Energy Bars ----
    const rL = splitX + 14;
    const rW = width - splitX - 24;
    const midY = Math.round(height * 0.56);

    ctx.fillStyle = pal.ink2;
    ctx.font = '600 11px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('动量矢量和 P₁ + P₂ = P₀', rL, 17);

    const p1x = m1 * b1.vx;
    const p1y = m1 * b1.vy;
    const p2x = massRatio * b2.vx;
    const p2y = massRatio * b2.vy;
    const p0x = m1 * v0;
    const pTotX = p1x + p2x;
    const pTotY = p1y + p2y;

    const voX = rL + Math.min(28, rW * 0.16);
    const voY = Math.round((28 + midY) * 0.52);
    const pScale = Math.min((rW - 44) / Math.max(1.3, p0x * 1.15), (midY - 46) * 0.48);

    // Reference P0 dashed vector
    ctx.save();
    ctx.setLineDash([4, 3]);
    drawArrow(ctx, voX, voY, voX + p0x * pScale, voY, pal.ink3, 6, 1.5);
    ctx.restore();

    // p1 from origin, p2 from tip of p1 (head-to-tail triangle!)
    const tip1X = voX + p1x * pScale;
    const tip1Y = voY - p1y * pScale;
    const tip2X = tip1X + p2x * pScale;
    const tip2Y = tip1Y - p2y * pScale;
    drawArrow(ctx, voX, voY, tip1X, tip1Y, pal.accent, 6, 2.2);
    if (Math.hypot(p2x, p2y) > 0.02) {
      drawArrow(ctx, tip1X, tip1Y, tip2X, tip2Y, pal.crimson, 6, 2.2);
    }
    drawArrow(ctx, voX, voY, voX + pTotX * pScale, voY - pTotY * pScale, pal.emerald, 7, 2.0);

    // Compact legend for vectors
    ctx.font = '600 10.5px ui-monospace, monospace';
    ctx.fillStyle = pal.accent;
    ctx.fillText('p₁', rL, midY - 6);
    ctx.fillStyle = pal.crimson;
    ctx.fillText('p₂', rL + 26, midY - 6);
    ctx.fillStyle = pal.emerald;
    ctx.fillText('P_tot (守恒)', rL + 52, midY - 6);

    // Bottom Energy Conservation / Loss bars
    const k1 = 0.5 * m1 * (b1.vx * b1.vx + b1.vy * b1.vy);
    const k2 = 0.5 * massRatio * (b2.vx * b2.vx + b2.vy * b2.vy);
    const kLoss = Math.max(0, K0 - (k1 + k2));
    const lossPct = (kLoss / Math.max(1e-6, K0)) * 100;

    const barTop = midY + 14;
    ctx.fillStyle = pal.ink2;
    ctx.font = '600 11px system-ui, sans-serif';
    ctx.fillText(`动能分配与非弹性耗散 (损失 ${lossPct.toFixed(1)}%)`, rL, barTop);

    const barY = barTop + 14;
    const barH = 20;
    const w1 = (k1 / K0) * rW;
    const w2 = (k2 / K0) * rW;
    const wL = Math.max(0, rW - w1 - w2);

    ctx.fillStyle = pal.accent;
    ctx.fillRect(rL, barY, w1, barH);
    ctx.fillStyle = pal.crimson;
    ctx.fillRect(rL + w1, barY, w2, barH);
    ctx.fillStyle = pal.amberSoft;
    ctx.fillRect(rL + w1 + w2, barY, wL, barH);
    ctx.strokeStyle = pal.axis;
    ctx.lineWidth = 1;
    ctx.strokeRect(rL, barY, rW, barH);

    // Labels under bar
    const ly = barY + barH + 16;
    ctx.font = '600 10.5px ui-monospace, monospace';
    ctx.fillStyle = pal.accent;
    ctx.fillText(`K₁ ${(k1 / K0 * 100).toFixed(0)}%`, rL, ly);
    ctx.fillStyle = pal.crimson;
    ctx.fillText(`K₂ ${(k2 / K0 * 100).toFixed(0)}%`, rL + Math.min(72, rW * 0.34), ly);
    ctx.fillStyle = pal.amber;
    ctx.fillText(`ΔK ${lossPct.toFixed(0)}%`, rL + Math.min(144, rW * 0.68), ly);

    const theta1 = Math.atan2(b1.vy, b1.vx) * (180 / Math.PI);
    renderMetrics(shell, [
      { label: '总动量 |P|', value: `${Math.hypot(pTotX, pTotY).toFixed(3)} (P₀=${p0x.toFixed(3)})`, tone: 'emerald' },
      { label: '动能损失 ΔK/K₀', value: `${lossPct.toFixed(1)}%`, tone: lossPct > 1 ? 'amber' : 'accent' },
      { label: '散射角 θ₁', value: `${theta1.toFixed(1)}°`, tone: 'accent' },
      { label: '恢复系数 e', value: restitution.toFixed(2) },
    ]);
  }

  function drawKepler(ctx, width, height, pal) {
    const splitX = Math.round(width * 0.56);
    ctx.strokeStyle = pal.grid;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(splitX, 10);
    ctx.lineTo(splitX, height - 10);
    ctx.stroke();

    const bOrb = aOrb * Math.sqrt(Math.max(1e-6, 1 - ecc * ecc));
    const scale = Math.min((splitX - 38) / (2.18 * aOrb), (height - 54) / Math.max(1.3, 2.2 * bOrb));
    // Ellipse center shifted so whole ellipse is centered nicely in left panel
    const ellCX = splitX * 0.5;
    const ellCY = height * 0.54;
    // Focus F1 is at (+a*ecc, 0) relative to ellipse center
    const f1X = ellCX + aOrb * ecc * scale;
    const f1Y = ellCY;
    const f2X = ellCX - aOrb * ecc * scale;
    const toX = (x) => f1X + x * scale;
    const toY = (y) => f1Y - y * scale;

    // Equal-time sectors (ΔM = 0.42 rad each):
    // Sector A near perihelion [-0.21, +0.21], Sector B near aphelion [pi - 0.21, pi + 0.21]
    const dM = 0.44;
    const drawSector = (mStart, mEnd, fillColor, strokeColor) => {
      const steps = 28;
      ctx.save();
      ctx.fillStyle = fillColor;
      ctx.strokeStyle = strokeColor;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(f1X, f1Y);
      for (let i = 0; i <= steps; i += 1) {
        const m = lerp(mStart, mEnd, i / steps);
        const p = keplerPosFromM(m, ecc);
        ctx.lineTo(toX(p.x), toY(p.y));
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    };

    drawSector(-dM * 0.5, dM * 0.5, pal.crimsonSoft, pal.crimson);
    drawSector(Math.PI - dM * 0.5, Math.PI + dM * 0.5, pal.accentSoft, pal.accent);
    // Live trailing equal-time sector
    drawSector(meanAnomaly - dM, meanAnomaly, pal.emeraldSoft, pal.emerald);

    // Orbit ellipse outline
    ctx.strokeStyle = pal.axis;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.ellipse(ellCX, ellCY, aOrb * scale, bOrb * scale, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Empty focus F2
    ctx.strokeStyle = pal.ink3;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(f2X, ellCY, 3.2, 0, Math.PI * 2);
    ctx.stroke();

    // Star at Focus F1
    const grad = ctx.createRadialGradient(f1X, f1Y, 2, f1X, f1Y, 15);
    grad.addColorStop(0, pal.amber);
    grad.addColorStop(1, 'rgba(245, 158, 11, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(f1X, f1Y, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = pal.amber;
    ctx.beginPath();
    ctx.arc(f1X, f1Y, 6.5, 0, Math.PI * 2);
    ctx.fill();

    // Current planet
    const cur = keplerPosFromM(meanAnomaly, ecc);
    const px = toX(cur.x);
    const py = toY(cur.y);
    ctx.strokeStyle = pal.ink3;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(f1X, f1Y);
    ctx.lineTo(px, py);
    ctx.stroke();

    // Velocity vector
    const vScale = 22;
    drawArrow(ctx, px, py, px + cur.vx * vScale, py - cur.vy * vScale, pal.emerald, 6, 1.8);

    ctx.fillStyle = pal.accent;
    ctx.beginPath();
    ctx.arc(px, py, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = pal.bg;
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.fillStyle = pal.ink2;
    ctx.font = '600 11px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('开普勒椭圆与等时扇形 (A₁ = A₂ = A_实时)', 12, 17);

    ctx.font = '600 10.5px ui-monospace, monospace';
    ctx.fillStyle = pal.crimson;
    ctx.textAlign = 'right';
    ctx.fillText('近日扇形 ΔA', splitX - 10, height - 10);
    ctx.fillStyle = pal.accent;
    ctx.textAlign = 'left';
    ctx.fillText('远日扇形 ΔA', 12, height - 10);

    // ---- RIGHT PANEL: Speed v(t), Radius r(t), and Constant dA/dt ----
    const pL = splitX + 38;
    const pR = width - 14;
    const pT = 30;
    const pB = height - 28;
    const dAdt = 0.5 * Math.sqrt(muGrav * aOrb * Math.max(1e-4, 1 - ecc * ecc));
    const vMax = Math.sqrt((muGrav * (1 + ecc)) / Math.max(0.12, aOrb * (1 - ecc)));
    const yCap = Math.max(2.6, vMax * 1.12);
    const toRX = (m) => pL + (m / (Math.PI * 2)) * (pR - pL);
    const toRY = (val) => pB - (clamp(val, 0, yCap) / yCap) * (pB - pT);

    ctx.strokeStyle = pal.grid;
    ctx.lineWidth = 1;
    for (let i = 1; i <= 3; i += 1) {
      const gy = pB - (i / 4) * (pB - pT);
      ctx.beginPath();
      ctx.moveTo(pL, gy);
      ctx.lineTo(pR, gy);
      ctx.stroke();
    }
    ctx.strokeStyle = pal.axis;
    ctx.beginPath();
    ctx.moveTo(pL, pT);
    ctx.lineTo(pL, pB);
    ctx.lineTo(pR, pB);
    ctx.stroke();

    // Analytical v(M) & r(M) over [0, 2pi]
    const drawCurve = (fn, color, lw = 2) => {
      ctx.strokeStyle = color;
      ctx.lineWidth = lw;
      ctx.beginPath();
      for (let i = 0; i <= 100; i += 1) {
        const m = (i / 100) * Math.PI * 2;
        const st = keplerPosFromM(m, ecc);
        const cx = toRX(m);
        const cy = toRY(fn(st));
        if (i === 0) ctx.moveTo(cx, cy);
        else ctx.lineTo(cx, cy);
      }
      ctx.stroke();
    };
    drawCurve((st) => st.speed, pal.crimson, 2.0);
    drawCurve((st) => st.r, pal.accent, 1.8);

    // Constant dA/dt line
    const ay = toRY(dAdt);
    ctx.save();
    ctx.setLineDash([5, 3]);
    ctx.strokeStyle = pal.emerald;
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(pL, ay);
    ctx.lineTo(pR, ay);
    ctx.stroke();
    ctx.restore();

    // Current M vertical marker
    const curX = toRX(meanAnomaly);
    ctx.strokeStyle = pal.ink3;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(curX, pT);
    ctx.lineTo(curX, pB);
    ctx.stroke();
    ctx.fillStyle = pal.crimson;
    ctx.beginPath();
    ctx.arc(curX, toRY(cur.speed), 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = pal.emerald;
    ctx.beginPath();
    ctx.arc(curX, ay, 4, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = pal.ink2;
    ctx.font = '600 11px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('速率 v、矢径 r 与恒定 dA/dt', splitX + 12, 17);

    ctx.font = '600 10.5px ui-monospace, monospace';
    ctx.fillStyle = pal.crimson;
    ctx.fillText('v(t)', pL + 6, pT + 12);
    ctx.fillStyle = pal.accent;
    ctx.fillText('r(t)', pL + 42, pT + 12);
    ctx.fillStyle = pal.emerald;
    ctx.fillText('dA/dt=const', pL + 78, pT + 12);

    ctx.fillStyle = pal.ink3;
    ctx.textAlign = 'center';
    ctx.fillText('0', pL, pB + 14);
    ctx.fillText('π (远日)', (pL + pR) * 0.5, pB + 14);
    ctx.fillText('2π', pR - 6, pB + 14);
    ctx.textAlign = 'right';
    ctx.fillText(yCap.toFixed(1), pL - 5, pT + 6);
    ctx.fillText('0', pL - 5, pB + 4);

    const vPeri = Math.sqrt((muGrav * (1 + ecc)) / Math.max(0.08, aOrb * (1 - ecc)));
    const vAph = Math.sqrt((muGrav * (1 - ecc)) / (aOrb * (1 + ecc)));
    renderMetrics(shell, [
      { label: '掠面速率 dA/dt', value: `${dAdt.toFixed(3)} (严格守恒)`, tone: 'emerald' },
      { label: '当前矢径 r/a', value: cur.r.toFixed(3), tone: 'accent' },
      { label: '当前速率 v', value: cur.speed.toFixed(3), tone: 'crimson' },
      { label: '近/远日速比', value: `${(vPeri / vAph).toFixed(2)}×`, tone: 'amber' },
    ]);
  }

  function draw() {
    const { ctx, width, height } = setupCanvasContext(shell.canvas);
    const pal = readThemePalette();
    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = pal.bg;
    ctx.fillRect(0, 0, width, height);
    if (mode === 'collision') drawCollision(ctx, width, height, pal);
    else drawKepler(ctx, width, height, pal);
  }

  let rafId = null;
  let lastTs = 0;
  let alive = true;
  const tick = (ts) => {
    if (!alive) return;
    const dt = lastTs ? clamp((ts - lastTs) / 1000, 0.004, 0.04) : 0.016;
    lastTs = ts;
    if (!paused) {
      if (mode === 'collision') stepCollision(dt);
      else stepKepler(dt);
    }
    draw();
    rafId = requestAnimationFrame(tick);
  };

  const modeBtns = Array.from(shell.controlsEl.querySelectorAll('[data-mode]'));
  const m2In = shell.controlsEl.querySelector('[data-c="m2"]');
  const eIn = shell.controlsEl.querySelector('[data-c="e"]');
  const bIn = shell.controlsEl.querySelector('[data-c="b"]');
  const eccIn = shell.controlsEl.querySelector('[data-c="ecc"]');
  const resetBtn = shell.controlsEl.querySelector('[data-c="reset"]');
  const pauseBtn = shell.controlsEl.querySelector('[data-c="pause"]');

  modeBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      mode = btn.dataset.mode;
      modeBtns.forEach((b) => b.classList.toggle('is-active', b === btn));
      updateControlVisibility();
      if (mode === 'collision') resetCollision();
      else resetKepler();
      draw();
    });
  });

  m2In.addEventListener('input', () => {
    massRatio = Number(m2In.value);
    shell.controlsEl.querySelector('[data-v="m2"]').textContent = massRatio.toFixed(2);
    resetCollision();
  });
  eIn.addEventListener('input', () => {
    restitution = Number(eIn.value);
    shell.controlsEl.querySelector('[data-v="e"]').textContent = restitution.toFixed(2);
    resetCollision();
  });
  bIn.addEventListener('input', () => {
    impactB = Number(bIn.value);
    shell.controlsEl.querySelector('[data-v="b"]').textContent = impactB.toFixed(2);
    resetCollision();
  });
  eccIn.addEventListener('input', () => {
    ecc = Number(eccIn.value);
    shell.controlsEl.querySelector('[data-v="ecc"]').textContent = ecc.toFixed(2);
  });
  resetBtn.addEventListener('click', () => {
    if (mode === 'collision') resetCollision();
    else resetKepler();
  });
  pauseBtn.addEventListener('click', () => {
    paused = !paused;
    pauseBtn.textContent = paused ? '继续' : '暂停';
    pauseBtn.classList.toggle('is-active', paused);
  });

  resetCollision();
  const unbind = bindThemeAndResize(containerEl, draw);
  rafId = requestAnimationFrame(tick);

  return () => {
    alive = false;
    if (rafId !== null) cancelAnimationFrame(rafId);
    unbind();
  };
}

// ============================================================================
// 2. rigid_gyro — 欧拉刚体自由转动与贾尼别科夫效应
// ============================================================================
function mountRigidGyro(containerEl, hostApi = null) {
  const isEqualInertia = () => Boolean(hostApi?.getCfFlags?.()?.equal_inertia);
  const shell = createLabShell(containerEl, {
    title: '欧拉刚体自由转动与贾尼别科夫效应',
    badge: 'MEC-05 · 欧拉刚体 / 贾尼别科夫效应',
    formula:
      'I_1\\dot{\\omega}_1=(I_2-I_3)\\omega_2\\omega_3,\\quad \\frac{L_1^2}{2I_1}+\\frac{L_2^2}{2I_2}+\\frac{L_3^2}{2I_3}=E,\\quad L_1^2+L_2^2+L_3^2=L^2',
    hint: '无外力矩刚体绕最小主轴 I₁ 或最大主轴 I₃ 旋转时波洛霍德曲线为闭合小椭圆（稳定）；绕中间主轴 I₂ 旋转时处于鞍点分界线附近，微扰即触发剧烈的 180° 周期性翻转（贾尼别科夫 / 网球拍定理），而空间角动量 L 始终严格守恒。',
  });

  let I1 = 1.0;
  let I2 = 2.2;
  let I3 = 3.2; // I1 + I2 = I3 for planar T-handle
  let perturb = 0.14;
  let preset = 'mid'; // 'min' | 'mid' | 'max'
  let paused = false;

  // Body angular velocity & quaternion q = [w, x, y, z]
  let w = [0.14, 3.8, 0.08];
  let q = [1, 0, 0, 0];
  let flips = 0;
  let lastSignW2 = 1;
  const tipTrail = [];
  const polhodeTrail = [];
  const MAX_TIP = 110;
  const MAX_POL = 260;

  function applyPreset(name) {
    preset = name;
    q = [1, 0, 0, 0];
    flips = 0;
    tipTrail.length = 0;
    polhodeTrail.length = 0;
    const spin = 3.8;
    if (name === 'min') {
      w = [spin, perturb * 1.1, perturb * 0.7];
    } else if (name === 'max') {
      w = [perturb * 0.7, perturb * 1.1, spin];
    } else {
      w = [perturb, spin, perturb * 0.55];
    }
    lastSignW2 = w[1] >= 0 ? 1 : -1;
  }

  function getEffInertias() {
    if (isEqualInertia()) {
      return [I2, I2, I2];
    }
    return [I1, I2, I3];
  }

  function eulerDeriv(omega, quat) {
    const [eI1, eI2, eI3] = getEffInertias();
    const [w1, w2, w3] = omega;
    const dw1 = ((eI2 - eI3) / eI1) * w2 * w3;
    const dw2 = ((eI3 - eI1) / eI2) * w3 * w1;
    const dw3 = ((eI1 - eI2) / eI3) * w1 * w2;

    // dq/dt = 0.5 * q ⊗ (0, w1, w2, w3)
    const [qw, qx, qy, qz] = quat;
    const dqw = 0.5 * (-qx * w1 - qy * w2 - qz * w3);
    const dqx = 0.5 * (qw * w1 + qy * w3 - qz * w2);
    const dqy = 0.5 * (qw * w2 - qx * w3 + qz * w1);
    const dqz = 0.5 * (qw * w3 + qx * w2 - qy * w1);
    return { dw: [dw1, dw2, dw3], dq: [dqw, dqx, dqy, dqz] };
  }

  function rotByQuat(quat, v) {
    const [qw, qx, qy, qz] = quat;
    const [vx, vy, vz] = v;
    const tx = 2 * (qy * vz - qz * vy);
    const ty = 2 * (qz * vx - qx * vz);
    const tz = 2 * (qx * vy - qy * vx);
    return [
      vx + qw * tx + (qy * tz - qz * ty),
      vy + qw * ty + (qz * tx - qx * tz),
      vz + qw * tz + (qx * ty - qy * tx),
    ];
  }

  function stepPhysics(dt) {
    const sub = 8;
    const h = dt / sub;
    for (let s = 0; s < sub; s += 1) {
      const k1 = eulerDeriv(w, q);
      const w2 = [w[0] + 0.5 * h * k1.dw[0], w[1] + 0.5 * h * k1.dw[1], w[2] + 0.5 * h * k1.dw[2]];
      const q2 = [q[0] + 0.5 * h * k1.dq[0], q[1] + 0.5 * h * k1.dq[1], q[2] + 0.5 * h * k1.dq[2], q[3] + 0.5 * h * k1.dq[3]];
      const k2 = eulerDeriv(w2, q2);
      const w3 = [w[0] + 0.5 * h * k2.dw[0], w[1] + 0.5 * h * k2.dw[1], w[2] + 0.5 * h * k2.dw[2]];
      const q3 = [q[0] + 0.5 * h * k2.dq[0], q[1] + 0.5 * h * k2.dq[1], q[2] + 0.5 * h * k2.dq[2], q[3] + 0.5 * h * k2.dq[3]];
      const k3 = eulerDeriv(w3, q3);
      const w4 = [w[0] + h * k3.dw[0], w[1] + h * k3.dw[1], w[2] + h * k3.dw[2]];
      const q4 = [q[0] + h * k3.dq[0], q[1] + h * k3.dq[1], q[2] + h * k3.dq[2], q[3] + h * k3.dq[3]];
      const k4 = eulerDeriv(w4, q4);

      for (let i = 0; i < 3; i += 1) {
        w[i] += (h / 6) * (k1.dw[i] + 2 * k2.dw[i] + 2 * k3.dw[i] + k4.dw[i]);
      }
      for (let i = 0; i < 4; i += 1) {
        q[i] += (h / 6) * (k1.dq[i] + 2 * k2.dq[i] + 2 * k3.dq[i] + k4.dq[i]);
      }
      const qn = Math.hypot(q[0], q[1], q[2], q[3]) || 1;
      q[0] /= qn;
      q[1] /= qn;
      q[2] /= qn;
      q[3] /= qn;
    }

    if (preset === 'mid' && Math.abs(w[1]) > 0.6) {
      const sgn = w[1] > 0 ? 1 : -1;
      if (sgn !== lastSignW2) {
        flips += 1;
        lastSignW2 = sgn;
      }
    }

    // Track stem tip in lab frame (body e2 tip)
    const tipLab = rotByQuat(q, [0, 0.92, 0]);
    tipTrail.push(tipLab);
    if (tipTrail.length > MAX_TIP) tipTrail.shift();

    // Track body angular momentum L = (I1 w1, I2 w2, I3 w3) normalized on sphere
    const [eI1, eI2, eI3] = getEffInertias();
    const L1 = eI1 * w[0];
    const L2 = eI2 * w[1];
    const L3 = eI3 * w[2];
    const Lmag = Math.hypot(L1, L2, L3) || 1;
    polhodeTrail.push([L1 / Lmag, L2 / Lmag, L3 / Lmag]);
    if (polhodeTrail.length > MAX_POL) polhodeTrail.shift();
  }

  shell.controlsEl.innerHTML = `
    <div class="af-sb-presets">
      <button type="button" class="af-sb-btn" data-pre="min">最小主轴稳定 (I₁)</button>
      <button type="button" class="af-sb-btn is-active" data-pre="mid">中间主轴翻转 (贾尼别科夫)</button>
      <button type="button" class="af-sb-btn" data-pre="max">最大主轴稳定 (I₃)</button>
    </div>
    <div class="af-sb-ctrl">
      <label>初微扰 δ</label>
      <input type="range" min="0.03" max="0.55" step="0.01" value="${perturb}" data-c="delta">
      <span class="af-sb-val" data-v="delta">${perturb.toFixed(2)}</span>
    </div>
    <div class="af-sb-ctrl">
      <label>惯量比 I₂/I₁</label>
      <input type="range" min="1.40" max="2.80" step="0.05" value="${I2}" data-c="i2">
      <span class="af-sb-val" data-v="i2">${I2.toFixed(2)}</span>
    </div>
    <div class="af-sb-presets">
      <button type="button" class="af-sb-btn" data-c="reset">重置</button>
      <button type="button" class="af-sb-btn" data-c="pause">暂停</button>
    </div>
  `;

  function project3D(v, cx, cy, scale, yaw = 0.58, pitch = 0.34) {
    // Rotate view: yaw around Y, pitch around X
    const cyaw = Math.cos(yaw);
    const syaw = Math.sin(yaw);
    const cp = Math.cos(pitch);
    const sp = Math.sin(pitch);
    const x1 = v[0] * cyaw + v[2] * syaw;
    const z1 = -v[0] * syaw + v[2] * cyaw;
    const y2 = v[1] * cp - z1 * sp;
    const z2 = v[1] * sp + z1 * cp;
    const persp = 4.2 / (4.2 - z2);
    return { x: cx + x1 * scale * persp, y: cy - y2 * scale * persp, z: z2 };
  }

  function draw() {
    const { ctx, width, height } = setupCanvasContext(shell.canvas);
    const pal = readThemePalette();
    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = pal.bg;
    ctx.fillRect(0, 0, width, height);

    const splitX = Math.round(width * 0.52);
    ctx.strokeStyle = pal.grid;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(splitX, 10);
    ctx.lineTo(splitX, height - 10);
    ctx.stroke();

    // ---- LEFT PANEL: 3D T-Handle Rigid Body in Inertial Lab Frame ----
    const lcx = splitX * 0.5;
    const lcy = height * 0.54;
    const lScale = Math.min(splitX * 0.33, height * 0.34);

    // Subtle inertial reference axes
    const projL = (v) => project3D(v, lcx, lcy, lScale, 0.55, 0.3);
    const orig = projL([0, 0, 0]);
    for (const [vec, lbl] of [
      [[1.15, 0, 0], 'X'],
      [[0, 1.15, 0], 'Y'],
      [[0, 0, 1.15], 'Z'],
    ]) {
      const p = projL(vec);
      ctx.strokeStyle = pal.grid;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(orig.x, orig.y);
      ctx.lineTo(p.x, p.y);
      ctx.stroke();
      ctx.fillStyle = pal.ink3;
      ctx.font = '600 10.5px ui-monospace, monospace';
      ctx.textAlign = 'center';
      ctx.fillText(lbl, p.x, p.y - 3);
    }

    // Stem-tip 3D trail
    if (tipTrail.length > 1) {
      ctx.save();
      ctx.strokeStyle = pal.crimson;
      ctx.lineWidth = 1.6;
      for (let i = 1; i < tipTrail.length; i += 1) {
        const p0 = projL(tipTrail[i - 1]);
        const p1 = projL(tipTrail[i]);
        ctx.globalAlpha = (i / tipTrail.length) * 0.72;
        ctx.beginPath();
        ctx.moveTo(p0.x, p0.y);
        ctx.lineTo(p1.x, p1.y);
        ctx.stroke();
      }
      ctx.restore();
    }

    // T-Handle geometry in body frame:
    // Crossbar along body e1 (min I1), stem along body e2 (intermediate I2), normal e3 (max I3)
    const pLeft = rotByQuat(q, [-0.88, -0.18, 0]);
    const pRight = rotByQuat(q, [0.88, -0.18, 0]);
    const pHub = rotByQuat(q, [0, -0.18, 0]);
    const pTip = rotByQuat(q, [0, 0.92, 0]);

    const segs = [
      { a: pLeft, b: pHub, color: pal.accent, w: 9, cap: pal.accent },
      { a: pHub, b: pRight, color: pal.blue, w: 9, cap: pal.blue },
      { a: pHub, b: pTip, color: pal.crimson, w: 8, cap: pal.crimson },
    ].map((s) => {
      const pa = projL(s.a);
      const pb = projL(s.b);
      return { ...s, pa, pb, zAvg: (pa.z + pb.z) * 0.5 };
    });
    segs.sort((u, v) => u.zAvg - v.zAvg);

    for (const s of segs) {
      ctx.strokeStyle = s.color;
      ctx.lineWidth = s.w;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(s.pa.x, s.pa.y);
      ctx.lineTo(s.pb.x, s.pb.y);
      ctx.stroke();
      // Highlight bevel
      ctx.strokeStyle = pal.isDark ? 'rgba(255,255,255,0.28)' : 'rgba(255,255,255,0.45)';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(s.pa.x, s.pa.y);
      ctx.lineTo(s.pb.x, s.pb.y);
      ctx.stroke();
    }

    // Colored end weights so 180-deg flip is unmistakable
    const endNodes = [
      { pt: projL(pLeft), color: pal.accent, r: 7 },
      { pt: projL(pRight), color: pal.amber, r: 7 },
      { pt: projL(pTip), color: pal.crimson, r: 6.5 },
    ].sort((a, b) => a.pt.z - b.pt.z);
    for (const nd of endNodes) {
      ctx.fillStyle = nd.color;
      ctx.beginPath();
      ctx.arc(nd.pt.x, nd.pt.y, nd.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = pal.bg;
      ctx.lineWidth = 1.4;
      ctx.stroke();
    }

    // Conserved Lab Angular Momentum Vector L_lab
    const cfEq = isEqualInertia();
    const [eI1, eI2, eI3] = getEffInertias();
    const Lbody = [eI1 * w[0], eI2 * w[1], eI3 * w[2]];
    const Lmag = Math.hypot(Lbody[0], Lbody[1], Lbody[2]) || 1;
    const Llab = rotByQuat(q, [Lbody[0] / Lmag, Lbody[1] / Lmag, Lbody[2] / Lmag]);
    const pLtip = projL([Llab[0] * 1.12, Llab[1] * 1.12, Llab[2] * 1.12]);
    drawArrow(ctx, orig.x, orig.y, pLtip.x, pLtip.y, pal.emerald, 7, 2.2);
    ctx.fillStyle = pal.emerald;
    ctx.font = '700 11px ui-monospace, monospace';
    ctx.textAlign = 'left';
    ctx.fillText('L (空间恒定)', pLtip.x + 4, pLtip.y + 3);

    ctx.fillStyle = pal.ink2;
    ctx.font = '600 11px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('3D 空间姿态：T 型刚体无力矩旋转', 12, 17);

    // ---- RIGHT PANEL: Angular Momentum Sphere & Polhode Intersection ----
    const rcx = splitX + (width - splitX) * 0.5;
    const rcy = height * 0.54;
    const rRad = Math.min((width - splitX) * 0.37, height * 0.35);
    const projR = (v) => project3D(v, rcx, rcy, rRad, 0.72, 0.36);

    // Sphere silhouette
    ctx.fillStyle = pal.isDark ? 'rgba(56,189,248,0.05)' : 'rgba(14,116,144,0.04)';
    ctx.strokeStyle = pal.axis;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(rcx, rcy, rRad * 1.02, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Wireframe great circles on sphere
    const drawGreatCircle = (fn, color, lw = 1, dashed = false) => {
      ctx.save();
      if (dashed) ctx.setLineDash([3, 3]);
      ctx.strokeStyle = color;
      ctx.lineWidth = lw;
      ctx.beginPath();
      const N = 64;
      for (let i = 0; i <= N; i += 1) {
        const a = (i / N) * Math.PI * 2;
        const p = projR(fn(a));
        if (i === 0) ctx.moveTo(p.x, p.y);
        else ctx.lineTo(p.x, p.y);
      }
      ctx.stroke();
      ctx.restore();
    };
    drawGreatCircle((a) => [Math.cos(a), Math.sin(a), 0], pal.grid, 1);
    drawGreatCircle((a) => [Math.cos(a), 0, Math.sin(a)], pal.grid, 1);
    drawGreatCircle((a) => [0, Math.cos(a), Math.sin(a)], pal.grid, 1);

    // Analytical separatrix planes: L3 = ± sqrt(I3(I2-I1) / (I1(I3-I2))) * L1
    if (!cfEq) {
      const slope = Math.sqrt((I3 * (I2 - I1)) / Math.max(1e-6, I1 * (I3 - I2)));
      const sepNorm = Math.hypot(1, slope);
      for (const sgn of [1, -1]) {
        drawGreatCircle(
          (a) => [(Math.cos(a) * 1) / sepNorm, Math.sin(a), (sgn * Math.cos(a) * slope) / sepNorm],
          pal.amber,
          1.25,
          true
        );
      }
    } else {
      ctx.fillStyle = pal.crimson;
      ctx.font = '700 10px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('⚠ I₁=I₂=I₃：鞍点分界线与翻转消失', rcx, 32);
    }

    // Body axes L1, L2, L3
    const rOrig = projR([0, 0, 0]);
    for (const [vec, lbl, col] of [
      [[1.22, 0, 0], 'L₁(稳)', pal.accent],
      [[0, 1.22, 0], 'L₂(鞍)', pal.crimson],
      [[0, 0, 1.22], 'L₃(稳)', pal.violet],
    ]) {
      const pt = projR(vec);
      drawArrow(ctx, rOrig.x, rOrig.y, pt.x, pt.y, col, 5, 1.4);
      ctx.fillStyle = col;
      ctx.font = '600 10.5px ui-monospace, monospace';
      ctx.textAlign = 'center';
      ctx.fillText(lbl, pt.x, pt.y - 4);
    }

    // Polhode curve traced in body frame
    if (polhodeTrail.length > 1) {
      ctx.strokeStyle = pal.emerald;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      for (let i = 0; i < polhodeTrail.length; i += 1) {
        const pt = projR(polhodeTrail[i]);
        if (i === 0) ctx.moveTo(pt.x, pt.y);
        else ctx.lineTo(pt.x, pt.y);
      }
      ctx.stroke();
    }

    // Current L vector point on momentum sphere
    const curL = [Lbody[0] / Lmag, Lbody[1] / Lmag, Lbody[2] / Lmag];
    const pCurL = projR(curL);
    ctx.fillStyle = pal.emerald;
    ctx.beginPath();
    ctx.arc(pCurL.x, pCurL.y, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = pal.bg;
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.fillStyle = pal.ink2;
    ctx.font = '600 11px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('角动量球与能量椭球交线 (波洛霍德)', splitX + 10, 17);

    const energy = 0.5 * (eI1 * w[0] * w[0] + eI2 * w[1] * w[1] + eI3 * w[2] * w[2]);
    renderMetrics(shell, [
      { label: '转动动能 E', value: energy.toFixed(2), tone: 'emerald' },
      { label: '角动量 |L|', value: Lmag.toFixed(2), tone: 'accent' },
      { label: '中间轴 ω₂', value: `${w[1] >= 0 ? '+' : ''}${w[1].toFixed(2)}`, tone: cfEq ? 'emerald' : 'crimson' },
      { label: '累计翻转', value: cfEq ? '球对称稳定 (0 次)' : preset === 'mid' ? `${flips} 次` : '稳定 (0 次)', tone: cfEq ? 'crimson' : 'amber' },
    ]);
  }

  let rafId = null;
  let lastTs = 0;
  let alive = true;
  const tick = (ts) => {
    if (!alive) return;
    const dt = lastTs ? clamp((ts - lastTs) / 1000, 0.004, 0.035) : 0.016;
    lastTs = ts;
    if (!paused) stepPhysics(dt);
    draw();
    rafId = requestAnimationFrame(tick);
  };

  const preBtns = Array.from(shell.controlsEl.querySelectorAll('[data-pre]'));
  const dIn = shell.controlsEl.querySelector('[data-c="delta"]');
  const i2In = shell.controlsEl.querySelector('[data-c="i2"]');
  const resetBtn = shell.controlsEl.querySelector('[data-c="reset"]');
  const pauseBtn = shell.controlsEl.querySelector('[data-c="pause"]');

  preBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      preBtns.forEach((b) => b.classList.toggle('is-active', b === btn));
      applyPreset(btn.dataset.pre);
    });
  });
  dIn.addEventListener('input', () => {
    perturb = Number(dIn.value);
    shell.controlsEl.querySelector('[data-v="delta"]').textContent = perturb.toFixed(2);
    applyPreset(preset);
  });
  i2In.addEventListener('input', () => {
    I2 = Number(i2In.value);
    I3 = I1 + I2;
    shell.controlsEl.querySelector('[data-v="i2"]').textContent = I2.toFixed(2);
    applyPreset(preset);
  });
  resetBtn.addEventListener('click', () => applyPreset(preset));
  pauseBtn.addEventListener('click', () => {
    paused = !paused;
    pauseBtn.textContent = paused ? '继续' : '暂停';
    pauseBtn.classList.toggle('is-active', paused);
  });

  applyPreset('mid');
  const unbindCfGyro = hostApi?.onCfChange?.(() => {
    applyPreset(preset);
    draw();
  });
  const unbind = bindThemeAndResize(containerEl, draw);
  rafId = requestAnimationFrame(tick);

  return () => {
    alive = false;
    if (rafId !== null) cancelAnimationFrame(rafId);
    unbindCfGyro?.();
    unbind();
  };
}

// ============================================================================
// 3. aharonov_bohm — 阿哈罗诺夫-玻姆效应与规范势拓扑相位
// ============================================================================
function mountAharonovBohm(containerEl, hostApi = null) {
  const isNoGauge = () => Boolean(hostApi?.getCfFlags?.()?.no_gauge_phase);
  const shell = createLabShell(containerEl, {
    title: '阿哈罗诺夫-玻姆效应与规范势拓扑相位',
    badge: 'EM-04 · 规范势 / AB 拓扑相位',
    formula:
      '\\vec{A}(\\vec{r})=\\frac{\\Phi_B}{2\\pi r}\\hat{\\phi}\\;(r>a),\\quad \\Delta\\phi_{\\text{AB}}=\\frac{e}{\\hbar}\\oint\\vec{A}\\cdot d\\vec{l}=2\\pi\\frac{\\Phi_B}{\\Phi_0}',
    hint: '电子束绕过屏蔽螺线管时所经区域磁场 B≡0，不受任何经典洛伦兹力；但环形矢势 A 赋予上下路径相对拓扑相位 Δφ_AB = 2π Φ_B/Φ₀，使干涉条纹整体平移，每增加一个磁通量子 Φ₀=h/e 条纹周期复原。',
  });

  let fluxRatio = 0.5; // Phi_B / Phi_0
  let slitSep = 1.0; // normalized d
  let autoSweep = false;
  let paused = false;
  let phaseT = 0;

  shell.controlsEl.innerHTML = `
    <div class="af-sb-ctrl">
      <label>磁通量子比 Φ_B/Φ₀</label>
      <input type="range" min="-2.00" max="2.00" step="0.02" value="${fluxRatio}" data-c="flux">
      <span class="af-sb-val" data-v="flux">${fluxRatio.toFixed(2)}</span>
    </div>
    <div class="af-sb-ctrl">
      <label>狭缝间距 d/d₀</label>
      <input type="range" min="0.65" max="1.60" step="0.05" value="${slitSep}" data-c="sep">
      <span class="af-sb-val" data-v="sep">${slitSep.toFixed(2)}</span>
    </div>
    <div class="af-sb-presets">
      <button type="button" class="af-sb-btn" data-flux="0">Φ=0</button>
      <button type="button" class="af-sb-btn is-active" data-flux="0.5">0.5 Φ₀ (暗纹)</button>
      <button type="button" class="af-sb-btn" data-flux="1">1.0 Φ₀ (复原)</button>
      <button type="button" class="af-sb-btn" data-c="sweep">自动扫磁通</button>
      <button type="button" class="af-sb-btn" data-c="pause">暂停</button>
    </div>
  `;

  function intensity(yNorm, phiAB) {
    // Double-slit interference with single-slit sinc^2 envelope
    const envArg = Math.PI * 0.72 * yNorm;
    const sinc = Math.abs(envArg) < 1e-5 ? 1 : Math.sin(envArg) / envArg;
    const pathPhase = Math.PI * 3.1 * slitSep * yNorm;
    const c = Math.cos(pathPhase - 0.5 * phiAB);
    return sinc * sinc * c * c;
  }

  function draw() {
    const { ctx, width, height } = setupCanvasContext(shell.canvas);
    const pal = readThemePalette();
    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = pal.bg;
    ctx.fillRect(0, 0, width, height);

    const splitX = Math.round(width * 0.6);
    ctx.strokeStyle = pal.grid;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(splitX, 10);
    ctx.lineTo(splitX, height - 10);
    ctx.stroke();

    const cfNoGauge = isNoGauge();
    const phiAB = cfNoGauge ? 0 : 2 * Math.PI * fluxRatio;

    // ---- LEFT PANEL: Double Slit + Shielded Solenoid + Vector Potential A + Wavefronts ----
    const cy = height * 0.53;
    const srcX = 24;
    const wallX = Math.round(splitX * 0.34);
    const solX = Math.round(splitX * 0.54);
    const detX = splitX - 18;
    const slitGap = clamp(height * 0.17 * slitSep, 24, height * 0.31);
    const s1Y = cy - slitGap;
    const s2Y = cy + slitGap;
    const solR = Math.min(20, slitGap * 0.54);

    // 1) Azimuthal Vector Potential A(r) = (Phi_B / 2pi r) phi_hat around solenoid
    if (Math.abs(fluxRatio) > 0.02 && !cfNoGauge) {
      const sign = fluxRatio >= 0 ? 1 : -1;
      const strength = clamp(Math.abs(fluxRatio), 0.15, 2.0);
      const rings = [solR + 13, solR + 28, solR + 45];
      rings.forEach((rad, ri) => {
        ctx.save();
        ctx.strokeStyle = pal.violet;
        ctx.globalAlpha = clamp(0.16 + 0.22 * (1 - ri * 0.25) * Math.min(1.3, strength), 0.1, 0.55);
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(solX, cy, rad, 0, Math.PI * 2);
        ctx.stroke();

        const nArr = 6 + ri * 2;
        const arrLen = clamp((13 * Math.min(1.5, strength)) / (1 + ri * 0.45), 6, 15);
        for (let k = 0; k < nArr; k += 1) {
          const ang = (k / nArr) * Math.PI * 2 + phaseT * 0.15 * sign;
          const tx = -Math.sin(ang) * sign;
          const ty = Math.cos(ang) * sign;
          const ax = solX + rad * Math.cos(ang);
          const ay = cy + rad * Math.sin(ang);
          if (ax < wallX + 6 || ax > detX - 6 || ay < 24 || ay > height - 10) continue;
          drawArrow(ctx, ax - tx * arrLen * 0.5, ay - ty * arrLen * 0.5, ax + tx * arrLen * 0.5, ay + ty * arrLen * 0.5, pal.violet, 4.5, 1.3);
        }
        ctx.restore();
      });
    }

    // 2) Propagating electron de Broglie wavefronts from S1 (top) and S2 (bottom)
    const lambdaPx = 22;
    const maxWaveR = detX - wallX + 18;
    const drawWaveArcs = (sx, sy, phaseShift, color) => {
      ctx.save();
      ctx.beginPath();
      ctx.rect(wallX + 2, 22, detX - wallX - 2, height - 30);
      ctx.clip();
      ctx.strokeStyle = color;
      ctx.lineWidth = 1.45;
      const frac = (((phaseT * 1.8 + phaseShift / (2 * Math.PI)) % 1) + 1) % 1;
      for (let k = 0; k * lambdaPx < maxWaveR; k += 1) {
        const r = (k + frac) * lambdaPx;
        if (r < 6) continue;
        ctx.globalAlpha = clamp(0.68 * (1 - r / (maxWaveR * 1.12)), 0.08, 0.68);
        ctx.beginPath();
        ctx.arc(sx, sy, r, -Math.PI * 0.44, Math.PI * 0.44);
        ctx.stroke();
      }
      ctx.restore();
    };
    drawWaveArcs(wallX, s1Y, +0.5 * phiAB, pal.accent);
    drawWaveArcs(wallX, s2Y, -0.5 * phiAB, pal.emerald);

    // Incoming beam wavefronts from emitter
    ctx.save();
    ctx.strokeStyle = pal.ink3;
    ctx.lineWidth = 1.2;
    const inFrac = (phaseT * 1.8) % 1;
    for (let k = 0; k < 5; k += 1) {
      const x = srcX + 12 + (k + inFrac) * ((wallX - srcX - 18) / 5);
      if (x < wallX - 4) {
        ctx.globalAlpha = 0.45;
        ctx.beginPath();
        ctx.moveTo(x, cy - slitGap * 0.9);
        ctx.lineTo(x, cy + slitGap * 0.9);
        ctx.stroke();
      }
    }
    ctx.restore();

    // Classical path guide curves around solenoid
    ctx.save();
    ctx.setLineDash([4, 3]);
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = pal.accent;
    ctx.beginPath();
    ctx.moveTo(srcX, cy);
    ctx.lineTo(wallX, s1Y);
    ctx.quadraticCurveTo(solX, s1Y - 12, detX, cy);
    ctx.stroke();
    ctx.strokeStyle = pal.emerald;
    ctx.beginPath();
    ctx.moveTo(srcX, cy);
    ctx.lineTo(wallX, s2Y);
    ctx.quadraticCurveTo(solX, s2Y + 12, detX, cy);
    ctx.stroke();
    ctx.restore();

    // Emitter icon
    ctx.fillStyle = pal.accent;
    ctx.beginPath();
    ctx.arc(srcX, cy, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = pal.ink2;
    ctx.font = '600 10.5px ui-monospace, monospace';
    ctx.textAlign = 'center';
    ctx.fillText('e⁻', srcX, cy - 10);

    // Double-slit barrier
    ctx.fillStyle = pal.ink2;
    const slitH = 9;
    ctx.fillRect(wallX - 3, 24, 6, Math.max(0, s1Y - slitH - 24));
    ctx.fillRect(wallX - 3, s1Y + slitH, 6, Math.max(0, s2Y - slitH - (s1Y + slitH)));
    ctx.fillRect(wallX - 3, s2Y + slitH, 6, Math.max(0, height - 10 - (s2Y + slitH)));

    // Shielded Solenoid (B ≠ 0 inside, B ≡ 0 outside)
    ctx.fillStyle = pal.amberSoft;
    ctx.strokeStyle = pal.amber;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.arc(solX, cy, solR, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // B-field symbol inside solenoid (dot for +, cross for -)
    ctx.fillStyle = pal.amber;
    ctx.strokeStyle = pal.amber;
    ctx.lineWidth = 1.8;
    if (Math.abs(fluxRatio) < 0.03) {
      ctx.font = '700 10.5px ui-monospace, monospace';
      ctx.textAlign = 'center';
      ctx.fillText('B=0', solX, cy + 4);
    } else if (fluxRatio > 0) {
      ctx.beginPath();
      ctx.arc(solX, cy, 3.8, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.beginPath();
      ctx.moveTo(solX - 5, cy - 5);
      ctx.lineTo(solX + 5, cy + 5);
      ctx.moveTo(solX + 5, cy - 5);
      ctx.lineTo(solX - 5, cy + 5);
      ctx.stroke();
    }

    // Labels in left panel
    ctx.fillStyle = cfNoGauge ? pal.crimson : pal.ink2;
    ctx.font = '600 11px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(
      cfNoGauge ? '⚠ 已关闭规范势耦合：磁通变化不再产生拓扑相移' : '管外 B≡0 而矢势 A≠0 · 电子双路径波前',
      12,
      17
    );
    ctx.fillStyle = cfNoGauge ? pal.crimson : pal.violet;
    ctx.font = '600 10.5px ui-monospace, monospace';
    ctx.fillText(cfNoGauge ? 'A 耦合=0' : 'A(r)∝Φ/r', solX + solR + 6, cy + solR + 22);

    // ---- RIGHT PANEL: Detector Screen Fringes + Intensity Profile I(y) ----
    const stripX = splitX + 14;
    const stripW = 24;
    const plotL = stripX + stripW + 10;
    const plotR = width - 16;
    const topY = 28;
    const botY = height - 22;
    const spanY = botY - topY;

    // Fringe heatmap strip
    const rows = Math.max(80, Math.round(spanY));
    for (let i = 0; i < rows; i += 1) {
      const yNorm = (i / (rows - 1)) * 2 - 1; // [-1, 1]
      const val = intensity(yNorm, phiAB);
      const py = topY + (i / rows) * spanY;
      const rh = spanY / rows + 0.8;
      if (pal.isDark) {
        const lum = Math.round(18 + val * 225);
        ctx.fillStyle = `rgb(${Math.round(lum * 0.28)}, ${Math.round(lum * 0.78)}, ${lum})`;
      } else {
        const inv = 1 - val;
        ctx.fillStyle = `rgb(${Math.round(14 + inv * 234)}, ${Math.round(116 + inv * 131)}, ${Math.round(144 + inv * 102)})`;
      }
      ctx.fillRect(stripX, py, stripW, rh);
    }
    ctx.strokeStyle = pal.axis;
    ctx.lineWidth = 1;
    ctx.strokeRect(stripX, topY, stripW, spanY);

    // Center axis y = 0
    ctx.strokeStyle = pal.grid;
    ctx.beginPath();
    ctx.moveTo(plotL, cy);
    ctx.lineTo(plotR, cy);
    ctx.moveTo(plotL, topY);
    ctx.lineTo(plotL, botY);
    ctx.stroke();

    // Reference Phi=0 dashed curve
    ctx.save();
    ctx.setLineDash([4, 3]);
    ctx.strokeStyle = pal.ink3;
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    for (let i = 0; i <= 140; i += 1) {
      const yNorm = (i / 140) * 2 - 1;
      const val = intensity(yNorm, 0);
      const px = plotL + val * (plotR - plotL);
      const py = topY + (i / 140) * spanY;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();
    ctx.restore();

    // Shifted intensity curve I(y) with shaded fill
    ctx.fillStyle = pal.accentSoft;
    ctx.strokeStyle = pal.accent;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(plotL, topY);
    for (let i = 0; i <= 140; i += 1) {
      const yNorm = (i / 140) * 2 - 1;
      const val = intensity(yNorm, phiAB);
      const px = plotL + val * (plotR - plotL);
      const py = topY + (i / 140) * spanY;
      ctx.lineTo(px, py);
    }
    ctx.lineTo(plotL, botY);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Highlight central fringe shift marker
    const fringeSpacing = 1 / (3.1 * slitSep); // in yNorm units (half-period=1/(3.1 d))
    const effFluxForShift = cfNoGauge ? 0 : fluxRatio;
    const wrappedShift = ((((effFluxForShift + 0.5) % 1) + 1) % 1) - 0.5;
    const peakYNorm = wrappedShift * fringeSpacing;
    const peakPy = topY + ((peakYNorm + 1) * 0.5) * spanY;
    ctx.fillStyle = pal.crimson;
    ctx.beginPath();
    ctx.arc(plotL + intensity(peakYNorm, phiAB) * (plotR - plotL), peakPy, 4, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = pal.ink2;
    ctx.font = '600 11px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(cfNoGauge ? '干涉屏 I(y) 冻结于 Φ=0' : '干涉屏强度 I(y) (虚线: Φ=0)', splitX + 12, 17);
    ctx.fillStyle = pal.ink3;
    ctx.font = '600 10.5px ui-monospace, monospace';
    ctx.fillText('I(y)/I₀ →', plotL + 4, height - 6);

    const centerI = intensity(0, phiAB);
    renderMetrics(shell, [
      { label: '磁通比 Φ_B/Φ₀', value: fluxRatio.toFixed(2), tone: 'amber' },
      {
        label: '拓扑相移 Δφ_AB',
        value: cfNoGauge ? '0.00π (规范耦合关闭)' : `${(2 * fluxRatio).toFixed(2)}π (${phiAB.toFixed(2)} rad)`,
        tone: cfNoGauge ? 'crimson' : 'accent',
      },
      { label: '中央强度 I(0)/I₀', value: centerI.toFixed(3), tone: centerI < 0.15 ? 'crimson' : 'emerald' },
      { label: '条纹平移 Δy/Λ', value: cfNoGauge ? '0.00 级 (冻结)' : `${fluxRatio >= 0 ? '+' : ''}${fluxRatio.toFixed(2)} 级` },
    ]);
  }

  let rafId = null;
  let lastTs = 0;
  let alive = true;
  const tick = (ts) => {
    if (!alive) return;
    const dt = lastTs ? clamp((ts - lastTs) / 1000, 0.004, 0.04) : 0.016;
    lastTs = ts;
    if (!paused) {
      phaseT += dt;
      if (autoSweep) {
        fluxRatio += dt * 0.35;
        if (fluxRatio > 2.0) fluxRatio = -2.0;
        fluxIn.value = fluxRatio.toFixed(2);
        shell.controlsEl.querySelector('[data-v="flux"]').textContent = fluxRatio.toFixed(2);
      }
    }
    draw();
    rafId = requestAnimationFrame(tick);
  };

  const fluxIn = shell.controlsEl.querySelector('[data-c="flux"]');
  const sepIn = shell.controlsEl.querySelector('[data-c="sep"]');
  const fluxBtns = Array.from(shell.controlsEl.querySelectorAll('[data-flux]'));
  const sweepBtn = shell.controlsEl.querySelector('[data-c="sweep"]');
  const pauseBtn = shell.controlsEl.querySelector('[data-c="pause"]');

  fluxIn.addEventListener('input', () => {
    autoSweep = false;
    sweepBtn.classList.remove('is-active');
    fluxRatio = Number(fluxIn.value);
    shell.controlsEl.querySelector('[data-v="flux"]').textContent = fluxRatio.toFixed(2);
    fluxBtns.forEach((b) => b.classList.remove('is-active'));
  });
  sepIn.addEventListener('input', () => {
    slitSep = Number(sepIn.value);
    shell.controlsEl.querySelector('[data-v="sep"]').textContent = slitSep.toFixed(2);
  });
  fluxBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      autoSweep = false;
      sweepBtn.classList.remove('is-active');
      fluxRatio = Number(btn.dataset.flux);
      fluxIn.value = fluxRatio.toFixed(2);
      shell.controlsEl.querySelector('[data-v="flux"]').textContent = fluxRatio.toFixed(2);
      fluxBtns.forEach((b) => b.classList.toggle('is-active', b === btn));
    });
  });
  sweepBtn.addEventListener('click', () => {
    autoSweep = !autoSweep;
    sweepBtn.classList.toggle('is-active', autoSweep);
    fluxBtns.forEach((b) => b.classList.remove('is-active'));
  });
  pauseBtn.addEventListener('click', () => {
    paused = !paused;
    pauseBtn.textContent = paused ? '继续' : '暂停';
    pauseBtn.classList.toggle('is-active', paused);
  });

  const unbindCfAb = hostApi?.onCfChange?.(() => draw());
  const unbind = bindThemeAndResize(containerEl, draw);
  rafId = requestAnimationFrame(tick);

  return () => {
    alive = false;
    if (rafId !== null) cancelAnimationFrame(rafId);
    unbindCfAb?.();
    unbind();
  };
}

// ============================================================================
// 4. laser_cavity — 受激辐射、粒子数反转与激光阈值谐振腔
// ============================================================================
function mountLaserCavity(containerEl) {
  const shell = createLabShell(containerEl, {
    title: '受激辐射、粒子数反转与激光阈值谐振腔',
    badge: 'EM-05 · 受激辐射 / 激光阈值谐振腔',
    formula:
      'g_{\\text{th}}=\\alpha_i+\\frac{1}{2L}\\ln\\frac{1}{R_1 R},\\quad \\Delta\\nu_{\\text{FSR}}=\\frac{c}{2L},\\quad P_{\\text{out}}\\propto(1-R)(R_p-R_{\\text{th}})_+',
    hint: '当泵浦速率 R_p 超过激光阈值 R_th 时，增益介质粒子数反转被钳位在 N_th，腔内满足 g(ν_m)>g_th 的纵模开始受激雪崩放大并从右侧部分透射镜输出相干激光；缩短腔长 L 会拉宽纵模间距 Δν_FSR。',
  });

  let pump = 2.1; // R_p
  let refl = 0.85; // output coupler reflectivity R
  let cavLen = 1.0; // normalized L
  let paused = false;

  const rand = mulberry32(5052026);
  const R1 = 0.995;
  const alphaInt = 0.08;
  const gammaSp = 0.65;
  const Bcoeff = 0.55;
  const betaSp = 0.015;

  // Dynamic rate-equation variables
  let invN = 0.5;
  let photonsQ = 0.1;
  let simT = 0;

  // Visual atoms inside gain rod
  const atoms = Array.from({ length: 36 }, (_, i) => ({
    u: ((i % 9) + 0.5) / 9,
    v: (Math.floor(i / 9) + 0.5) / 4,
    phase: rand() * Math.PI * 2,
    thresh: rand(),
  }));

  // Visual photon packets
  const packets = Array.from({ length: 28 }, () => ({
    x: rand(), // 0..1 inside cavity, >1 output beam
    y: 0.25 + rand() * 0.5,
    dir: rand() < 0.5 ? 1 : -1,
    angle: (rand() - 0.5) * 1.4,
    coherent: true,
  }));

  function cavityParams(Rp, R, L) {
    const mirrorLoss = -Math.log(Math.max(0.05, R1 * R)) / (2 * L);
    const gTh = alphaInt + mirrorLoss; // threshold gain
    const gammaC = 1.8 * gTh; // cavity photon decay rate
    const Nth = gammaC / Bcoeff;
    const Rth = gammaSp * Nth;
    // Exact positive root of steady-state rate equations with spontaneous betaSp:
    // B*q^2 + (gammaSp - B*Rp/gammaC)*q - betaSp*Rp*gammaSp/gammaC = 0 ... let's solve accurately:
    // N = Rp / (gammaSp + B*q), plug into (B*N - gammaC)*q + betaSp*gammaSp*N = 0:
    // B*gammaC*q^2 + (gammaSp*gammaC - B*Rp)*q - betaSp*gammaSp*Rp = 0
    const qa = Bcoeff * gammaC;
    const qb = gammaSp * gammaC - Bcoeff * Rp;
    const qc = -betaSp * gammaSp * Rp;
    const qSS = (-qb + Math.sqrt(Math.max(0, qb * qb - 4 * qa * qc))) / (2 * qa);
    const nSS = Rp / (gammaSp + Bcoeff * qSS);
    const pOut = (1 - R) * qSS * 1.6;
    return { gTh, gammaC, Nth, Rth, qSS, nSS, pOut };
  }

  function stepPhysics(dt) {
    simT += dt;
    const p = cavityParams(pump, refl, cavLen);
    // Integrate rate equations smoothly toward steady state
    const sub = 6;
    const h = (dt * 2.4) / sub;
    for (let s = 0; s < sub; s += 1) {
      const dN = pump - gammaSp * invN - Bcoeff * photonsQ * invN;
      const dQ = Bcoeff * photonsQ * invN - p.gammaC * photonsQ + betaSp * gammaSp * invN;
      invN = Math.max(0, invN + dN * h);
      photonsQ = Math.max(0.002, photonsQ + dQ * h);
    }

    const lasing = pump > p.Rth;
    const speed = 1.45 / Math.max(0.5, Math.sqrt(cavLen));
    for (const pk of packets) {
      if (lasing && pk.coherent) {
        pk.x += pk.dir * speed * dt;
        pk.y = lerp(pk.y, 0.5, dt * 3.5);
        if (pk.x <= 0.02) {
          pk.x = 0.02;
          pk.dir = 1;
        } else if (pk.x >= 0.98 && pk.dir > 0) {
          if (rand() < 1 - refl + 0.14) {
            // Transmitted out of M2 into output beam
            pk.x = 1.02;
          } else {
            pk.x = 0.98;
            pk.dir = -1;
          }
        } else if (pk.x > 1.55) {
          pk.x = 0.25 + rand() * 0.5;
          pk.y = 0.35 + rand() * 0.3;
          pk.dir = rand() < 0.5 ? 1 : -1;
        }
      } else {
        // Spontaneous isotropic emission
        pk.x += Math.cos(pk.angle) * 0.75 * dt;
        pk.y += Math.sin(pk.angle) * 0.75 * dt;
        if (pk.x < 0.04 || pk.x > 0.96 || pk.y < 0.1 || pk.y > 0.9) {
          pk.x = 0.22 + rand() * 0.56;
          pk.y = 0.28 + rand() * 0.44;
          pk.angle = rand() * Math.PI * 2;
        }
      }
    }
  }

  shell.controlsEl.innerHTML = `
    <div class="af-sb-ctrl">
      <label>泵浦速率 R_p</label>
      <input type="range" min="0.20" max="4.00" step="0.05" value="${pump}" data-c="pump">
      <span class="af-sb-val" data-v="pump">${pump.toFixed(2)}</span>
    </div>
    <div class="af-sb-ctrl">
      <label>腔镜反射率 R</label>
      <input type="range" min="0.40" max="0.97" step="0.01" value="${refl}" data-c="refl">
      <span class="af-sb-val" data-v="refl">${refl.toFixed(2)}</span>
    </div>
    <div class="af-sb-ctrl">
      <label>腔长 L/L₀</label>
      <input type="range" min="0.50" max="2.00" step="0.05" value="${cavLen}" data-c="len">
      <span class="af-sb-val" data-v="len">${cavLen.toFixed(2)}</span>
    </div>
    <div class="af-sb-presets">
      <button type="button" class="af-sb-btn" data-pre="sub">亚阈值</button>
      <button type="button" class="af-sb-btn is-active" data-pre="lase">稳态激射</button>
      <button type="button" class="af-sb-btn" data-c="pause">暂停</button>
    </div>
  `;

  function draw() {
    const { ctx, width, height } = setupCanvasContext(shell.canvas);
    const pal = readThemePalette();
    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = pal.bg;
    ctx.fillRect(0, 0, width, height);

    const splitX = Math.round(width * 0.52);
    ctx.strokeStyle = pal.grid;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(splitX, 10);
    ctx.lineTo(splitX, height - 10);
    ctx.stroke();

    const p = cavityParams(pump, refl, cavLen);
    const lasing = pump > p.Rth;
    const invFrac = clamp(invN / Math.max(0.2, p.Nth * 1.15), 0.05, 1.0);

    // ---- LEFT PANEL: Fabry-Perot Laser Cavity & Stimulated Emission ----
    const cavL = 18;
    const cavW = Math.round((splitX - 58) * (0.64 + 0.36 * clamp((cavLen - 0.5) / 1.5, 0, 1)));
    const cavR = cavL + cavW;
    const cavY = Math.round(height * 0.44);
    const cavH = Math.min(118, height * 0.42);
    const cavTop = cavY - cavH * 0.5;

    // Pump energy glow arrows from top & bottom into gain medium
    const rodL = cavL + cavW * 0.16;
    const rodW = cavW * 0.68;
    const rodH = cavH * 0.58;
    const rodTop = cavY - rodH * 0.5;

    const pumpAlpha = clamp(pump / 4.0, 0.15, 0.9);
    ctx.save();
    ctx.globalAlpha = pumpAlpha;
    for (let i = 0; i < 4; i += 1) {
      const px = rodL + ((i + 0.5) / 4) * rodW;
      drawArrow(ctx, px, cavTop - 10, px, rodTop - 3, pal.violet, 5, 1.5);
    }
    ctx.restore();

    // Gain medium crystal
    ctx.fillStyle = lasing ? pal.crimsonSoft : pal.accentSoft;
    ctx.strokeStyle = lasing ? pal.crimson : pal.accent;
    ctx.lineWidth = 1.5;
    drawRoundRect(ctx, rodL, rodTop, rodW, rodH, 7);
    ctx.fill();
    ctx.stroke();

    // Atoms inside gain rod (ground vs inverted/excited)
    for (const at of atoms) {
      const ax = rodL + 8 + at.u * (rodW - 16);
      const ay = rodTop + 7 + at.v * (rodH - 14);
      const excited = at.thresh < invFrac;
      ctx.fillStyle = excited ? pal.crimson : pal.ink3;
      ctx.globalAlpha = excited ? 0.92 : 0.38;
      ctx.beginPath();
      ctx.arc(ax, ay, excited ? 3.4 : 2.3, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Intracavity standing-wave beam glow when lasing
    if (lasing) {
      const glow = clamp(p.pOut / 1.2, 0.18, 0.9);
      ctx.save();
      ctx.fillStyle = pal.crimson;
      ctx.globalAlpha = glow * 0.24;
      ctx.fillRect(cavL + 5, cavY - 12, cavW - 10, 24);
      // Coherent sinusoidal standing wave
      ctx.strokeStyle = pal.crimson;
      ctx.globalAlpha = 0.72;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      const kWave = 6 * cavLen;
      for (let i = 0; i <= 70; i += 1) {
        const u = i / 70;
        const wx = cavL + 6 + u * (cavW - 12);
        const wy = cavY + Math.sin(u * Math.PI * kWave) * Math.cos(simT * 9) * 8 * Math.min(1.2, glow + 0.3);
        if (i === 0) ctx.moveTo(wx, wy);
        else ctx.lineTo(wx, wy);
      }
      ctx.stroke();
      ctx.restore();
    }

    // Photon packets
    const nShow = lasing ? packets.length : Math.max(8, Math.round(12 * clamp(pump / 2, 0.3, 1)));
    for (let i = 0; i < nShow; i += 1) {
      const pk = packets[i];
      if (!lasing && pk.x > 1) continue;
      const px = pk.x <= 1 ? cavL + 6 + pk.x * (cavW - 12) : cavR + 6 + (pk.x - 1) * (splitX - cavR - 14);
      const py = cavTop + pk.y * cavH;
      if (px > splitX - 8) continue;
      ctx.fillStyle = lasing && pk.coherent ? pal.crimson : pal.amber;
      ctx.beginPath();
      ctx.arc(px, py, lasing && pk.coherent ? 2.8 : 2.2, 0, Math.PI * 2);
      ctx.fill();
    }

    // Output laser beam to the right of M2
    if (lasing) {
      const beamThick = clamp(2.5 + p.pOut * 4.5, 2.5, 11);
      ctx.save();
      ctx.fillStyle = pal.crimson;
      ctx.globalAlpha = 0.28;
      ctx.fillRect(cavR + 4, cavY - beamThick, splitX - cavR - 10, beamThick * 2);
      ctx.globalAlpha = 0.92;
      ctx.fillRect(cavR + 4, cavY - beamThick * 0.38, splitX - cavR - 10, beamThick * 0.76);
      ctx.restore();
    }

    // Rear mirror M1 (HR 99.5%) and Output Coupler M2 (R)
    ctx.fillStyle = pal.accent;
    ctx.fillRect(cavL, cavTop, 6, cavH);
    ctx.fillStyle = pal.accent;
    ctx.globalAlpha = 0.45 + 0.55 * refl;
    ctx.fillRect(cavR - 5, cavTop, 5, cavH);
    ctx.globalAlpha = 1;
    ctx.strokeStyle = pal.accent;
    ctx.lineWidth = 1.2;
    ctx.strokeRect(cavR - 5, cavTop, 5, cavH);

    // Mirror & status annotations
    ctx.font = '600 10.5px ui-monospace, monospace';
    ctx.fillStyle = pal.ink2;
    ctx.textAlign = 'center';
    ctx.fillText('M₁(99.5%)', cavL + 14, cavTop + cavH + 15);
    ctx.fillText(`M₂(${Math.round(refl * 100)}%)`, cavR - 2, cavTop + cavH + 15);

    // Population inversion progress bar at bottom-left
    const ibX = 18;
    const ibY = height - 38;
    const ibW = splitX - 36;
    ctx.fillStyle = pal.ink2;
    ctx.font = '600 10.5px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(
      lasing ? '粒子数反转 N 已钳位于阈值 N_th · 相干受激放大' : '粒子数反转 N < N_th · 仅自发荧光辐射',
      ibX,
      ibY - 5
    );
    ctx.fillStyle = pal.bgSubtle;
    ctx.fillRect(ibX, ibY, ibW, 11);
    ctx.fillStyle = lasing ? pal.crimson : pal.amber;
    ctx.fillRect(ibX, ibY, ibW * clamp(invN / Math.max(0.2, p.Nth * 1.25), 0, 1), 11);
    // Threshold tick on bar
    const thX = ibX + ibW * (1 / 1.25);
    ctx.strokeStyle = pal.ink;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(thX, ibY - 2);
    ctx.lineTo(thX, ibY + 13);
    ctx.stroke();

    ctx.fillStyle = pal.ink2;
    ctx.font = '600 11px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('法布里-珀罗谐振腔与受激辐射', 12, 17);

    // ---- RIGHT PANEL: Top = Gain Profile + Mode Comb, Bottom = L-I Threshold Curve ----
    const pL = splitX + 34;
    const pR = width - 14;
    const midY = Math.round(height * 0.52);

    // Top chart: Gain g(nu) & Fabry-Perot longitudinal modes
    const gT = 28;
    const gB = midY - 14;
    const nuSpan = 6.0; // -3 to +3 around center frequency
    const peakGain = (pump / Math.max(0.1, p.Rth)) * p.gTh; // small-signal gain proportional to pump
    const gMaxY = Math.max(1.2, p.gTh * 2.4, peakGain * 1.1);
    const toGX = (nu) => pL + ((nu + nuSpan * 0.5) / nuSpan) * (pR - pL);
    const toGY = (g) => gB - (clamp(g, 0, gMaxY) / gMaxY) * (gB - gT);

    ctx.strokeStyle = pal.axis;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(pL, gT);
    ctx.lineTo(pL, gB);
    ctx.lineTo(pR, gB);
    ctx.stroke();

    // Lorentzian atomic gain curve g(nu)
    const gainAt = (nu) => peakGain / (1 + (nu / 1.15) * (nu / 1.15));
    ctx.fillStyle = pal.accentSoft;
    ctx.strokeStyle = pal.accent;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(pL, gB);
    for (let i = 0; i <= 90; i += 1) {
      const nu = -nuSpan * 0.5 + (i / 90) * nuSpan;
      ctx.lineTo(toGX(nu), toGY(gainAt(nu)));
    }
    ctx.lineTo(pR, gB);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Loss threshold line g_th
    const thY = toGY(p.gTh);
    ctx.save();
    ctx.setLineDash([4, 3]);
    ctx.strokeStyle = pal.amber;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(pL, thY);
    ctx.lineTo(pR, thY);
    ctx.stroke();
    ctx.restore();

    // Fabry-Perot longitudinal modes spaced by FSR = 0.85 / L
    const fsr = 0.85 / cavLen;
    let activeModes = 0;
    const maxM = Math.floor((nuSpan * 0.48) / fsr);
    for (let m = -maxM; m <= maxM; m += 1) {
      const nu = m * fsr;
      const gVal = gainAt(nu);
      const isActive = gVal > p.gTh;
      if (isActive) activeModes += 1;
      const mx = toGX(nu);
      const my = toGY(gVal);
      ctx.strokeStyle = isActive ? pal.crimson : pal.ink3;
      ctx.lineWidth = isActive ? 2.4 : 1.1;
      ctx.beginPath();
      ctx.moveTo(mx, gB);
      ctx.lineTo(mx, my);
      ctx.stroke();
      if (isActive) {
        ctx.fillStyle = pal.crimson;
        ctx.beginPath();
        ctx.arc(mx, my, 2.8, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    ctx.fillStyle = pal.ink2;
    ctx.font = '600 11px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`增益线型与纵模梳 (${activeModes} 模激射)`, splitX + 12, 17);
    ctx.fillStyle = pal.amber;
    ctx.font = '600 10.5px ui-monospace, monospace';
    ctx.textAlign = 'right';
    ctx.fillText('g_th', pR, thY - 3);

    // Bottom chart: Input-Output L-I Threshold Curve P_out(R_p)
    const liT = midY + 18;
    const liB = height - 24;
    const rpMax = 4.0;
    const pMaxRef = Math.max(0.8, cavityParams(rpMax, refl, cavLen).pOut * 1.15);
    const toLX = (rp) => pL + (rp / rpMax) * (pR - pL);
    const toLY = (po) => liB - (clamp(po, 0, pMaxRef) / pMaxRef) * (liB - liT);

    ctx.strokeStyle = pal.axis;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(pL, liT);
    ctx.lineTo(pL, liB);
    ctx.lineTo(pR, liB);
    ctx.stroke();

    // Threshold vertical guide
    if (p.Rth <= rpMax) {
      const rx = toLX(p.Rth);
      ctx.save();
      ctx.setLineDash([3, 3]);
      ctx.strokeStyle = pal.amber;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(rx, liT);
      ctx.lineTo(rx, liB);
      ctx.stroke();
      ctx.restore();
      ctx.fillStyle = pal.amber;
      ctx.font = '600 10.5px ui-monospace, monospace';
      ctx.textAlign = 'center';
      ctx.fillText('R_th', rx, liT + 10);
    }

    // L-I curve
    ctx.strokeStyle = pal.emerald;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    for (let i = 0; i <= 80; i += 1) {
      const rp = (i / 80) * rpMax;
      const po = cavityParams(rp, refl, cavLen).pOut;
      const cx = toLX(rp);
      const cy = toLY(po);
      if (i === 0) ctx.moveTo(cx, cy);
      else ctx.lineTo(cx, cy);
    }
    ctx.stroke();

    // Operating point
    const opX = toLX(pump);
    const opY = toLY(p.pOut);
    ctx.fillStyle = lasing ? pal.crimson : pal.amber;
    ctx.beginPath();
    ctx.arc(opX, opY, 4.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = pal.bg;
    ctx.lineWidth = 1.4;
    ctx.stroke();

    ctx.fillStyle = pal.ink2;
    ctx.font = '600 11px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('泵浦-输出阈值曲线 P_out(R_p)', splitX + 12, midY + 8);
    ctx.fillStyle = pal.ink3;
    ctx.font = '600 10.5px ui-monospace, monospace';
    ctx.textAlign = 'center';
    ctx.fillText('泵浦速率 R_p →', (pL + pR) * 0.5, height - 6);

    renderMetrics(shell, [
      { label: '阈值泵浦 R_th', value: p.Rth.toFixed(2), tone: 'amber' },
      { label: '输出功率 P_out', value: `${p.pOut.toFixed(2)} mW`, tone: lasing ? 'crimson' : '' },
      { label: '纵模间隔 Δν_FSR', value: `${(150 / cavLen).toFixed(0)} MHz`, tone: 'accent' },
      { label: '激射纵模数', value: `${activeModes} 模`, tone: 'emerald' },
    ]);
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

  const pumpIn = shell.controlsEl.querySelector('[data-c="pump"]');
  const reflIn = shell.controlsEl.querySelector('[data-c="refl"]');
  const lenIn = shell.controlsEl.querySelector('[data-c="len"]');
  const preBtns = Array.from(shell.controlsEl.querySelectorAll('[data-pre]'));
  const pauseBtn = shell.controlsEl.querySelector('[data-c="pause"]');

  pumpIn.addEventListener('input', () => {
    pump = Number(pumpIn.value);
    shell.controlsEl.querySelector('[data-v="pump"]').textContent = pump.toFixed(2);
    preBtns.forEach((b) => b.classList.remove('is-active'));
  });
  reflIn.addEventListener('input', () => {
    refl = Number(reflIn.value);
    shell.controlsEl.querySelector('[data-v="refl"]').textContent = refl.toFixed(2);
  });
  lenIn.addEventListener('input', () => {
    cavLen = Number(lenIn.value);
    shell.controlsEl.querySelector('[data-v="len"]').textContent = cavLen.toFixed(2);
  });
  preBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      preBtns.forEach((b) => b.classList.toggle('is-active', b === btn));
      pump = btn.dataset.pre === 'sub' ? 0.45 : 2.6;
      pumpIn.value = pump.toFixed(2);
      shell.controlsEl.querySelector('[data-v="pump"]').textContent = pump.toFixed(2);
    });
  });
  pauseBtn.addEventListener('click', () => {
    paused = !paused;
    pauseBtn.textContent = paused ? '继续' : '暂停';
    pauseBtn.classList.toggle('is-active', paused);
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
// 5. brownian_fdt — 朗之万随机动力学与爱因斯坦涨落-耗散定理
// ============================================================================
function mountBrownianFdt(containerEl, hostApi = null) {
  const isFdtBroken = () => Boolean(hostApi?.getCfFlags?.()?.break_fdt_balance);
  const FDT_NOISE_MULT = 3.0; // Decouple stochastic noise amplitude 3x while leaving drag γ unchanged => T_eff = 9 T_bath
  const DEFAULT_FORMULA =
    'm\\dot{\\vec{v}}=-\\gamma\\vec{v}+\\sqrt{2\\gamma k_B T}\\,\\vec{\\xi}(t),\\quad \\langle\\Delta r^2(t)\\rangle=4Dt,\\quad D=\\frac{k_B T}{\\gamma}';
  const DEFAULT_HINT =
    '16 个二维布朗粒子受热浴分子随机撞击（涨落）与流体黏滞阻力（耗散）共同支配。涨落-耗散定理保证二者由温度 T 严格锁定，使系综均方位移 ⟨Δr²(t)⟩ 线性增长并贴近爱因斯坦理论斜率 4(k_B T/γ)t。';

  const shell = createLabShell(containerEl, {
    title: '朗之万随机动力学与爱因斯坦涨落-耗散定理',
    badge: 'THM-04 · 朗之万方程 / 涨落耗散',
    formula: DEFAULT_FORMULA,
    hint: DEFAULT_HINT,
  });

  let temp = 2.0; // k_B T
  let gamma = 1.4; // drag coefficient
  let paused = false;
  let seedCounter = 4041;
  let rand = mulberry32(seedCounter);

  const N_PARTICLES = 16;
  const mass = 0.25;
  let simT = 0;
  let particles = [];
  const msdHist = []; // { t, msd, stdErr, theory }
  let sampleAccum = 0;

  function resetEnsemble() {
    seedCounter += 17;
    rand = mulberry32(seedCounter);
    simT = 0;
    sampleAccum = 0;
    msdHist.length = 0;
    const vStd = Math.sqrt(temp / mass);
    particles = Array.from({ length: N_PARTICLES }, (_, idx) => ({
      x: 0,
      y: 0,
      vx: gaussianNoise(rand) * vStd,
      vy: gaussianNoise(rand) * vStd,
      trail: [[0, 0]],
      maxTrail: idx === 0 ? 340 : 45,
    }));
    msdHist.push({ t: 0, msd: 0, se: 0, th: 0 });
  }

  function stepPhysics(dt) {
    // BAOAB exact Ornstein-Uhlenbeck Langevin integrator with small substeps
    const cfBreak = isFdtBroken();
    const noiseMult = cfBreak ? FDT_NOISE_MULT : 1.0;
    const sub = Math.max(4, Math.ceil((gamma * dt) / (mass * 0.2)));
    const h = dt / sub;
    const c = Math.exp((-gamma * h) / mass);
    const sigmaV = noiseMult * Math.sqrt((temp / mass) * Math.max(0, 1 - c * c));

    for (let s = 0; s < sub; s += 1) {
      for (let i = 0; i < N_PARTICLES; i += 1) {
        const pt = particles[i];
        pt.x += 0.5 * h * pt.vx;
        pt.y += 0.5 * h * pt.vy;
        pt.vx = c * pt.vx + sigmaV * gaussianNoise(rand);
        pt.vy = c * pt.vy + sigmaV * gaussianNoise(rand);
        pt.x += 0.5 * h * pt.vx;
        pt.y += 0.5 * h * pt.vy;
      }
      simT += h;
    }

    for (let i = 0; i < N_PARTICLES; i += 1) {
      const pt = particles[i];
      pt.trail.push([pt.x, pt.y]);
      if (pt.trail.length > pt.maxTrail) pt.trail.shift();
    }

    sampleAccum += dt;
    if (sampleAccum >= 0.06) {
      sampleAccum = 0;
      let sumR2 = 0;
      let sumR4 = 0;
      for (let i = 0; i < N_PARTICLES; i += 1) {
        const r2 = particles[i].x * particles[i].x + particles[i].y * particles[i].y;
        sumR2 += r2;
        sumR4 += r2 * r2;
      }
      const meanR2 = sumR2 / N_PARTICLES;
      const varR2 = Math.max(0, sumR4 / N_PARTICLES - meanR2 * meanR2);
      const se = Math.sqrt(varR2 / N_PARTICLES);
      const Dth = temp / gamma;
      msdHist.push({ t: simT, msd: meanR2, se, th: 4 * Dth * simT });
      if (msdHist.length > 260) {
        // Keep time origin anchored by resetting gently after long run (~16s)
        resetEnsemble();
      }
    }
  }

  shell.controlsEl.innerHTML = `
    <div class="af-sb-ctrl">
      <label>热浴温度 k_B T</label>
      <input type="range" min="0.50" max="5.00" step="0.10" value="${temp}" data-c="temp">
      <span class="af-sb-val" data-v="temp">${temp.toFixed(1)}</span>
    </div>
    <div class="af-sb-ctrl">
      <label>流体阻尼 γ</label>
      <input type="range" min="0.50" max="4.00" step="0.10" value="${gamma}" data-c="gamma">
      <span class="af-sb-val" data-v="gamma">${gamma.toFixed(1)}</span>
    </div>
    <div class="af-sb-presets">
      <button type="button" class="af-sb-btn" data-pre="cold">低温高阻</button>
      <button type="button" class="af-sb-btn" data-pre="hot">高温低阻</button>
      <button type="button" class="af-sb-btn" data-c="reset">重置系综</button>
      <button type="button" class="af-sb-btn" data-c="pause">暂停</button>
    </div>
  `;

  function draw() {
    const { ctx, width, height } = setupCanvasContext(shell.canvas);
    const pal = readThemePalette();
    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = pal.bg;
    ctx.fillRect(0, 0, width, height);

    const cfBreak = isFdtBroken();
    const splitX = Math.round(width * 0.5);
    ctx.strokeStyle = pal.grid;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(splitX, 10);
    ctx.lineTo(splitX, height - 10);
    ctx.stroke();

    const Dth = temp / gamma;
    const rmsTh = Math.sqrt(Math.max(0.01, 4 * Dth * Math.max(simT, 0.25)));

    // Compute live kinetic temperature k_B T_eff = <1/2 m (vx^2 + vy^2)>
    let sumKe = 0;
    for (let i = 0; i < N_PARTICLES; i += 1) {
      const pt = particles[i];
      sumKe += 0.5 * mass * (pt.vx * pt.vx + pt.vy * pt.vy);
    }
    const kBT_eff = sumKe / N_PARTICLES;

    // ---- LEFT PANEL: 16 Brownian Particles + Highlighted Primary Particle ----
    const lcx = splitX * 0.5;
    const lcy = height * 0.54;
    const viewRadPx = Math.min(splitX * 0.43, height * 0.41);
    let maxCoord = Math.max(4.5, rmsTh * 1.45);
    for (let i = 0; i < N_PARTICLES; i += 1) {
      maxCoord = Math.max(maxCoord, Math.hypot(particles[i].x, particles[i].y) * 1.15);
    }
    const pxScale = viewRadPx / maxCoord;
    const toX = (x) => lcx + x * pxScale;
    const toY = (y) => lcy - y * pxScale;

    // Origin crosshairs & theoretical RMS diffusion circle sqrt(4Dt)
    ctx.strokeStyle = pal.grid;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(14, lcy);
    ctx.lineTo(splitX - 14, lcy);
    ctx.moveTo(lcx, 26);
    ctx.lineTo(lcx, height - 14);
    ctx.stroke();

    ctx.save();
    ctx.setLineDash([4, 3]);
    ctx.strokeStyle = pal.emerald;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(lcx, lcy, Math.min(viewRadPx, rmsTh * pxScale), 0, Math.PI * 2);
    ctx.stroke();
    if (cfBreak) {
      // Inflated non-equilibrium overheated RMS circle (3x noise => 9x variance => 3x radius)
      ctx.strokeStyle = pal.crimson;
      ctx.lineWidth = 1.4;
      ctx.setLineDash([2, 3]);
      ctx.beginPath();
      ctx.arc(lcx, lcy, Math.min(viewRadPx, rmsTh * FDT_NOISE_MULT * pxScale), 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();

    // 15 background ensemble particles + trails
    for (let i = 1; i < N_PARTICLES; i += 1) {
      const pt = particles[i];
      if (pt.trail.length > 1) {
        ctx.strokeStyle = cfBreak ? pal.amber : pal.accent;
        ctx.globalAlpha = 0.24;
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        for (let k = 0; k < pt.trail.length; k += 1) {
          const tx = toX(pt.trail[k][0]);
          const ty = toY(pt.trail[k][1]);
          if (k === 0) ctx.moveTo(tx, ty);
          else ctx.lineTo(tx, ty);
        }
        ctx.stroke();
      }
      ctx.globalAlpha = 0.68;
      ctx.fillStyle = cfBreak ? pal.amber : pal.accent;
      ctx.beginPath();
      ctx.arc(toX(pt.x), toY(pt.y), 3.1, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Highlighted primary particle #0 + full trail
    const p0 = particles[0];
    if (p0.trail.length > 1) {
      ctx.strokeStyle = pal.crimson;
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      for (let k = 0; k < p0.trail.length; k += 1) {
        const tx = toX(p0.trail[k][0]);
        const ty = toY(p0.trail[k][1]);
        if (k === 0) ctx.moveTo(tx, ty);
        else ctx.lineTo(tx, ty);
      }
      ctx.stroke();
    }
    ctx.fillStyle = pal.crimson;
    ctx.beginPath();
    ctx.arc(toX(p0.x), toY(p0.y), 5.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = pal.bg;
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.fillStyle = cfBreak ? pal.crimson : pal.ink2;
    ctx.font = cfBreak ? '700 10.5px system-ui, sans-serif' : '600 11px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(
      cfBreak ? '⚠ FDT 破缺：噪声 3× 脱钩 (红圈过热逃逸 vs 绿圈 FDT)' : '16 粒子二维布朗随机游走 (虚圈: √4Dt)',
      12,
      17
    );

    // ---- RIGHT PANEL: Ensemble MSD <Δr²(t)> vs Einstein Theory 4Dt ----
    const pL = splitX + 42;
    const pR = width - 16;
    const pT = 30;
    const pB = height - 28;

    const tMax = Math.max(4.0, simT * 1.08);
    let yMax = Math.max(8.0, 4 * Dth * tMax * 1.18);
    for (const pt of msdHist) {
      yMax = Math.max(yMax, (pt.msd + pt.se * 0.6) * 1.12);
    }
    const toRX = (t) => pL + (t / tMax) * (pR - pL);
    const toRY = (v) => pB - (clamp(v, 0, yMax) / yMax) * (pB - pT);

    // Gridlines
    ctx.strokeStyle = pal.grid;
    ctx.lineWidth = 1;
    for (let i = 1; i <= 3; i += 1) {
      const gy = pB - (i / 4) * (pB - pT);
      ctx.beginPath();
      ctx.moveTo(pL, gy);
      ctx.lineTo(pR, gy);
      ctx.stroke();
    }
    ctx.strokeStyle = pal.axis;
    ctx.beginPath();
    ctx.moveTo(pL, pT);
    ctx.lineTo(pL, pB);
    ctx.lineTo(pR, pB);
    ctx.stroke();

    // When FDT is broken, shade divergence gap between broken MSD and FDT baseline
    if (cfBreak && msdHist.length > 1) {
      ctx.fillStyle = pal.crimsonSoft;
      ctx.beginPath();
      for (let i = 0; i < msdHist.length; i += 1) {
        const pt = msdHist[i];
        const x = toRX(pt.t);
        const y = toRY(pt.msd);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      for (let i = msdHist.length - 1; i >= 0; i -= 1) {
        const pt = msdHist[i];
        ctx.lineTo(toRX(pt.t), toRY(pt.th));
      }
      ctx.closePath();
      ctx.fill();
    } else if (msdHist.length > 1) {
      // ±1 SE shaded band around ensemble MSD
      ctx.fillStyle = pal.accentSoft;
      ctx.beginPath();
      for (let i = 0; i < msdHist.length; i += 1) {
        const pt = msdHist[i];
        const x = toRX(pt.t);
        const y = toRY(pt.msd + pt.se);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      for (let i = msdHist.length - 1; i >= 0; i -= 1) {
        const pt = msdHist[i];
        ctx.lineTo(toRX(pt.t), toRY(Math.max(0, pt.msd - pt.se)));
      }
      ctx.closePath();
      ctx.fill();
    }

    // Einstein FDT theoretical baseline 4Dt
    ctx.save();
    ctx.setLineDash([5, 4]);
    ctx.strokeStyle = pal.emerald;
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(toRX(0), toRY(0));
    ctx.lineTo(toRX(tMax), toRY(4 * Dth * tMax));
    ctx.stroke();
    ctx.restore();

    // Live ensemble <Δr²(t)> curve
    if (msdHist.length > 1) {
      ctx.strokeStyle = cfBreak ? pal.crimson : pal.accent;
      ctx.lineWidth = 2.3;
      ctx.beginPath();
      for (let i = 0; i < msdHist.length; i += 1) {
        const pt = msdHist[i];
        const x = toRX(pt.t);
        const y = toRY(pt.msd);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }

    // Labels
    ctx.fillStyle = cfBreak ? pal.crimson : pal.ink2;
    ctx.font = '600 11px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(
      cfBreak ? 'FDT 破缺实测 ⟨Δr²⟩ vs 基准 4(k_BT/γ)t' : '系综均方位移 ⟨Δr²(t)⟩ vs 4Dt',
      splitX + 12,
      17
    );
    ctx.font = '600 10.5px ui-monospace, monospace';
    ctx.fillStyle = cfBreak ? pal.crimson : pal.accent;
    ctx.fillText(cfBreak ? '— 破缺实测 (≈9×过热)' : '— 系综 ⟨Δr²⟩', pL + 6, pT + 12);
    ctx.fillStyle = pal.emerald;
    ctx.fillText('-- FDT 基准 4(k_BT/γ)t', pL + (cfBreak ? 132 : 90), pT + 12);

    ctx.fillStyle = pal.ink3;
    ctx.textAlign = 'right';
    ctx.fillText(yMax.toFixed(0), pL - 5, pT + 6);
    ctx.fillText((yMax * 0.5).toFixed(0), pL - 5, (pT + pB) * 0.5 + 4);
    ctx.fillText('0', pL - 5, pB + 4);
    ctx.textAlign = 'center';
    ctx.fillText(`时间 t (${tMax.toFixed(1)}s)`, (pL + pR) * 0.5, height - 6);

    const last = msdHist[msdHist.length - 1] || { t: 0, msd: 0, th: 0 };
    const Dsim = last.t > 0.25 ? last.msd / (4 * last.t) : cfBreak ? Dth * FDT_NOISE_MULT * FDT_NOISE_MULT : Dth;
    if (cfBreak) {
      renderMetrics(shell, [
        { label: 'FDT 基准 D₀=k_BT/γ', value: Dth.toFixed(2), tone: 'emerald' },
        { label: '破缺实测 D_sim', value: `${Dsim.toFixed(2)} (≈${(Dsim / Math.max(0.01, Dth)).toFixed(1)}×)`, tone: 'crimson' },
        { label: '有效动能温 k_BT_eff', value: `${kBT_eff.toFixed(2)} (热浴 ${temp.toFixed(1)})`, tone: 'crimson' },
        { label: '能量均分判决', value: '破缺 · 非平衡过热', tone: 'amber' },
      ]);
      shell.setFormula(
        `m\\dot{\\vec{v}} = -\\gamma\\vec{v} + 3\\sqrt{2\\gamma k_B T}\\,\\vec{\\xi}(t) \\implies T_{\\text{eff}} \\approx ${kBT_eff.toFixed(1)} \\neq T_{\\text{bath}} = ${temp.toFixed(1)}`
      );
      shell.setHint(
        `涨落-耗散定理 (FDT) 已强行打破：随机噪声幅值放大 3× 而阻尼 γ 不变，能量注入是耗散的 9 倍，有效动能温度 T_eff ≈ ${kBT_eff.toFixed(2)} 远超热浴温度 ${temp.toFixed(1)}，系综 ⟨Δr²⟩ 斜率剧烈偏离爱因斯坦基准线，破坏能量均分与第二类永动机禁令！`
      );
    } else {
      renderMetrics(shell, [
        { label: '理论扩散 D=k_BT/γ', value: Dth.toFixed(2), tone: 'emerald' },
        { label: '实测拟合 D_sim', value: Dsim.toFixed(2), tone: 'accent' },
        { label: '当前 ⟨Δr²⟩', value: last.msd.toFixed(2), tone: 'crimson' },
        { label: '理论值 4Dt', value: last.th.toFixed(2), tone: 'amber' },
      ]);
      shell.setFormula(DEFAULT_FORMULA);
      shell.setHint(DEFAULT_HINT);
    }
  }

  let rafId = null;
  let lastTs = 0;
  let alive = true;
  const tick = (ts) => {
    if (!alive) return;
    const dt = lastTs ? clamp((ts - lastTs) / 1000, 0.004, 0.035) : 0.016;
    lastTs = ts;
    if (!paused) stepPhysics(dt);
    draw();
    rafId = requestAnimationFrame(tick);
  };

  const tIn = shell.controlsEl.querySelector('[data-c="temp"]');
  const gIn = shell.controlsEl.querySelector('[data-c="gamma"]');
  const preBtns = Array.from(shell.controlsEl.querySelectorAll('[data-pre]'));
  const resetBtn = shell.controlsEl.querySelector('[data-c="reset"]');
  const pauseBtn = shell.controlsEl.querySelector('[data-c="pause"]');

  tIn.addEventListener('input', () => {
    temp = Number(tIn.value);
    shell.controlsEl.querySelector('[data-v="temp"]').textContent = temp.toFixed(1);
    resetEnsemble();
  });
  gIn.addEventListener('input', () => {
    gamma = Number(gIn.value);
    shell.controlsEl.querySelector('[data-v="gamma"]').textContent = gamma.toFixed(1);
    resetEnsemble();
  });
  preBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      if (btn.dataset.pre === 'cold') {
        temp = 0.8;
        gamma = 3.0;
      } else {
        temp = 4.2;
        gamma = 0.8;
      }
      tIn.value = temp.toFixed(1);
      gIn.value = gamma.toFixed(1);
      shell.controlsEl.querySelector('[data-v="temp"]').textContent = temp.toFixed(1);
      shell.controlsEl.querySelector('[data-v="gamma"]').textContent = gamma.toFixed(1);
      resetEnsemble();
    });
  });
  resetBtn.addEventListener('click', resetEnsemble);
  pauseBtn.addEventListener('click', () => {
    paused = !paused;
    pauseBtn.textContent = paused ? '继续' : '暂停';
    pauseBtn.classList.toggle('is-active', paused);
  });

  resetEnsemble();
  const unbindCf = hostApi?.onCfChange?.(() => {
    resetEnsemble();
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
// 6. quantum_stats_bec — 量子统计：玻色-爱因斯坦凝聚、费米海与黑体辐射
// ============================================================================
function mountQuantumStatsBec(containerEl) {
  const FORMULA_BEC =
    '\\frac{N_0}{N}=1-\\left(\\frac{T}{T_c}\\right)^{3/2}\\;(T<T_c),\\quad f_{\\text{FD/BE}}(\\varepsilon)=\\frac{1}{e^{(\\varepsilon-\\mu)/k_B T}\\pm 1}';
  const FORMULA_BB =
    'B_\\lambda(T)=\\frac{2hc^2}{\\lambda^5}\\frac{1}{e^{hc/\\lambda k_B T}-1},\\quad \\lambda_{\\text{peak}}T=2.898\\times 10^6\\,\\text{nm}\\cdot\\text{K}';

  const shell = createLabShell(containerEl, {
    title: '量子统计：玻色-爱因斯坦凝聚与黑体辐射',
    badge: 'THM-05 · 量子统计 / 费米海与 BEC',
    formula: FORMULA_BEC,
    hint: '切换「BEC / 费米海」与「黑体辐射」：当 T/T_c < 1 时三维玻色气体在 p=0 处涌现宏观基态凝聚尖峰，而费米子因泡利不相容填充为阶跃状费米海；普朗克量子化截断了瑞利-金斯的紫外发散，色温升高时维恩峰向蓝紫端移动。',
  });

  let mode = 'bec'; // 'bec' | 'blackbody'
  let tRatio = 0.45; // T / T_c
  let tfRatio = 0.08; // T / T_F for Fermi-Dirac comparison
  let bbTemp = 5778; // K
  let phaseT = 0;
  let paused = false;

  const ZETA_3_2 = 2.612375348685;

  function polylog32(z) {
    let sum = 0;
    let zk = z;
    for (let k = 1; k <= 64; k += 1) {
      sum += zk / (k * Math.sqrt(k));
      zk *= z;
      if (zk < 1e-9) break;
    }
    return sum;
  }

  function solveFugacity(tr) {
    if (tr <= 1.0) return 1.0;
    const target = ZETA_3_2 * Math.pow(1 / tr, 1.5);
    let lo = 1e-6;
    let hi = 0.9999;
    for (let i = 0; i < 28; i += 1) {
      const mid = 0.5 * (lo + hi);
      if (polylog32(mid) < target) lo = mid;
      else hi = mid;
    }
    return 0.5 * (lo + hi);
  }

  shell.controlsEl.innerHTML = `
    <div class="af-sb-presets">
      <button type="button" class="af-sb-btn is-active" data-mode="bec">BEC / 费米海</button>
      <button type="button" class="af-sb-btn" data-mode="blackbody">黑体辐射谱</button>
    </div>
    <div class="af-sb-ctrl" data-grp="bec">
      <label>玻色温度 T/T_c</label>
      <input type="range" min="0.05" max="1.90" step="0.01" value="${tRatio}" data-c="tr">
      <span class="af-sb-val" data-v="tr">${tRatio.toFixed(2)}</span>
    </div>
    <div class="af-sb-ctrl" data-grp="bec">
      <label>费米温比 T/T_F</label>
      <input type="range" min="0.02" max="0.55" step="0.01" value="${tfRatio}" data-c="tfr">
      <span class="af-sb-val" data-v="tfr">${tfRatio.toFixed(2)}</span>
    </div>
    <div class="af-sb-ctrl" data-grp="blackbody" style="display:none">
      <label>黑体温度 T (K)</label>
      <input type="range" min="1600" max="10000" step="50" value="${bbTemp}" data-c="bbt">
      <span class="af-sb-val" data-v="bbt">${bbTemp}K</span>
    </div>
    <div class="af-sb-presets" data-grp="blackbody" style="display:none">
      <button type="button" class="af-sb-btn" data-bb="2800">2800K</button>
      <button type="button" class="af-sb-btn is-active" data-bb="5778">太阳 5778K</button>
      <button type="button" class="af-sb-btn" data-bb="9200">蓝星 9200K</button>
    </div>
    <div class="af-sb-presets">
      <button type="button" class="af-sb-btn" data-c="pause">暂停</button>
    </div>
  `;

  function updateVisibility() {
    shell.controlsEl.querySelectorAll('[data-grp="bec"]').forEach((el) => {
      el.style.display = mode === 'bec' ? '' : 'none';
    });
    shell.controlsEl.querySelectorAll('[data-grp="blackbody"]').forEach((el) => {
      el.style.display = mode === 'blackbody' ? '' : 'none';
    });
    shell.setFormula(mode === 'bec' ? FORMULA_BEC : FORMULA_BB);
  }

  function drawBecMode(ctx, width, height, pal) {
    const splitX = Math.round(width * 0.51);
    ctx.strokeStyle = pal.grid;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(splitX, 10);
    ctx.lineTo(splitX, height - 10);
    ctx.stroke();

    const n0Frac = tRatio < 1 ? 1 - Math.pow(tRatio, 1.5) : 0;
    const z = solveFugacity(tRatio);

    // ---- LEFT PANEL: Top Momentum Peak n(p), Bottom Condensate Fraction N0/N(T/Tc) ----
    const lL = 24;
    const lR = splitX - 16;
    const midY = Math.round(height * 0.54);
    const mT = 28;
    const mB = midY - 12;

    ctx.strokeStyle = pal.axis;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(lL, mB);
    ctx.lineTo(lR, mB);
    ctx.stroke();

    // Momentum profile n(p) for p in [-3, 3]: thermal Bose cloud + sharp Gaussian BEC spike at p=0
    const thermWidth = 0.55 + 0.55 * Math.sqrt(tRatio);
    const thermAmp = (1 - n0Frac) * (0.48 / Math.max(0.35, thermWidth));
    const becAmp = n0Frac * 1.45 * (1 + 0.03 * Math.sin(phaseT * 4));
    const yPeakCap = 1.65;

    // Thermal cloud fill
    ctx.fillStyle = pal.accentSoft;
    ctx.strokeStyle = pal.accent;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(lL, mB);
    for (let i = 0; i <= 120; i += 1) {
      const p = -3 + (i / 120) * 6;
      const thermal = thermAmp * Math.exp(-(p * p) / (2 * thermWidth * thermWidth));
      const px = lL + (i / 120) * (lR - lL);
      const py = mB - (clamp(thermal, 0, yPeakCap) / yPeakCap) * (mB - mT);
      ctx.lineTo(px, py);
    }
    ctx.lineTo(lR, mB);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Total profile including macroscopic BEC peak at p = 0
    if (n0Frac > 0.005) {
      ctx.fillStyle = pal.crimsonSoft;
      ctx.strokeStyle = pal.crimson;
      ctx.lineWidth = 2.1;
      ctx.beginPath();
      ctx.moveTo(lL, mB);
      for (let i = 0; i <= 140; i += 1) {
        const p = -3 + (i / 140) * 6;
        const thermal = thermAmp * Math.exp(-(p * p) / (2 * thermWidth * thermWidth));
        const condensate = becAmp * Math.exp(-(p * p) / (2 * 0.14 * 0.14));
        const px = lL + (i / 140) * (lR - lL);
        const py = mB - (clamp(thermal + condensate, 0, yPeakCap) / yPeakCap) * (mB - mT);
        ctx.lineTo(px, py);
      }
      ctx.lineTo(lR, mB);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    ctx.fillStyle = pal.ink2;
    ctx.font = '600 11px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('三维玻色气体动量分布 n(p) 与基态尖峰', 12, 17);
    ctx.font = '600 10.5px ui-monospace, monospace';
    ctx.fillStyle = n0Frac > 0 ? pal.crimson : pal.ink3;
    ctx.textAlign = 'center';
    ctx.fillText(n0Frac > 0 ? `BEC 凝聚峰 ${(n0Frac * 100).toFixed(0)}%` : '正常热玻色云 (N₀=0)', (lL + lR) * 0.5, mT + 11);

    // Bottom-left: Condensate fraction curve N0/N = max(0, 1 - (T/Tc)^1.5)
    const cL = 34;
    const cT = midY + 18;
    const cB = height - 24;
    const toCX = (tr) => cL + (tr / 2.0) * (lR - cL);
    const toCY = (f) => cB - f * (cB - cT);

    ctx.strokeStyle = pal.axis;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(cL, cT);
    ctx.lineTo(cL, cB);
    ctx.lineTo(lR, cB);
    ctx.stroke();

    // Critical point Tc dashed line
    const tcX = toCX(1.0);
    ctx.save();
    ctx.setLineDash([3, 3]);
    ctx.strokeStyle = pal.amber;
    ctx.beginPath();
    ctx.moveTo(tcX, cT);
    ctx.lineTo(tcX, cB);
    ctx.stroke();
    ctx.restore();

    ctx.strokeStyle = pal.crimson;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    for (let i = 0; i <= 80; i += 1) {
      const tr = (i / 80) * 2.0;
      const frac = tr < 1 ? 1 - Math.pow(tr, 1.5) : 0;
      const cx = toCX(tr);
      const cy = toCY(frac);
      if (i === 0) ctx.moveTo(cx, cy);
      else ctx.lineTo(cx, cy);
    }
    ctx.stroke();

    // Current T/Tc dot
    ctx.fillStyle = pal.crimson;
    ctx.beginPath();
    ctx.arc(toCX(tRatio), toCY(n0Frac), 4.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = pal.bg;
    ctx.lineWidth = 1.4;
    ctx.stroke();

    ctx.fillStyle = pal.ink2;
    ctx.font = '600 11px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('基态凝聚占比 N₀/N = 1-(T/T_c)³ᐟ²', 12, midY + 8);
    ctx.fillStyle = pal.ink3;
    ctx.font = '600 10.5px ui-monospace, monospace';
    ctx.textAlign = 'center';
    ctx.fillText('T_c', tcX, cB + 14);
    ctx.fillText('T / T_c', (cL + lR) * 0.5, height - 4);
    ctx.textAlign = 'right';
    ctx.fillText('1', cL - 5, cT + 6);
    ctx.fillText('0', cL - 5, cB + 4);

    // ---- RIGHT PANEL: Fermi-Dirac vs Bose-Einstein vs Maxwell-Boltzmann f(ε) ----
    const rL = splitX + 36;
    const rR = width - 14;
    const rT = 30;
    const rB = height - 28;
    const eMax = 2.2;
    const fMax = 1.65;
    const toRX = (e) => rL + (e / eMax) * (rR - rL);
    const toRY = (f) => rB - (clamp(f, 0, fMax) / fMax) * (rB - rT);

    // Grid
    ctx.strokeStyle = pal.grid;
    ctx.lineWidth = 1;
    for (const gv of [0.5, 1.0, 1.5]) {
      ctx.beginPath();
      ctx.moveTo(rL, toRY(gv));
      ctx.lineTo(rR, toRY(gv));
      ctx.stroke();
    }
    ctx.strokeStyle = pal.axis;
    ctx.beginPath();
    ctx.moveTo(rL, rT);
    ctx.lineTo(rL, rB);
    ctx.lineTo(rR, rB);
    ctx.stroke();

    // Fermi energy line ε_F = 1.0
    const efX = toRX(1.0);
    ctx.save();
    ctx.setLineDash([4, 3]);
    ctx.strokeStyle = pal.emerald;
    ctx.beginPath();
    ctx.moveTo(efX, rT);
    ctx.lineTo(efX, rB);
    ctx.stroke();
    ctx.restore();

    // Shaded Fermi Sea under f_FD(ε)
    const muF = 1.0 - (Math.PI * Math.PI / 12) * tfRatio * tfRatio;
    const fFD = (eps) => 1 / (Math.exp(clamp((eps - muF) / tfRatio, -40, 40)) + 1);
    ctx.fillStyle = pal.emeraldSoft;
    ctx.strokeStyle = pal.emerald;
    ctx.lineWidth = 2.3;
    ctx.beginPath();
    ctx.moveTo(toRX(0), rB);
    for (let i = 0; i <= 110; i += 1) {
      const eps = (i / 110) * eMax;
      ctx.lineTo(toRX(eps), toRY(fFD(eps)));
    }
    ctx.lineTo(rR, rB);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Bose-Einstein occupation f_BE(ε)
    const kTBose = Math.max(0.18, 0.55 * tRatio);
    const muB = Math.log(Math.max(1e-6, z)) * kTBose; // <= 0
    ctx.strokeStyle = pal.crimson;
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    let started = false;
    for (let i = 1; i <= 110; i += 1) {
      const eps = (i / 110) * eMax;
      const arg = (eps - muB) / kTBose;
      const val = 1 / Math.max(1e-4, Math.exp(clamp(arg, 1e-4, 40)) - 1);
      if (val > fMax * 1.15) continue;
      const cx = toRX(eps);
      const cy = toRY(val);
      if (!started) {
        ctx.moveTo(cx, cy);
        started = true;
      } else {
        ctx.lineTo(cx, cy);
      }
    }
    ctx.stroke();

    // Maxwell-Boltzmann classical curve
    ctx.save();
    ctx.setLineDash([4, 3]);
    ctx.strokeStyle = pal.amber;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    for (let i = 0; i <= 100; i += 1) {
      const eps = (i / 100) * eMax;
      const val = Math.exp(-(eps - 0.55) / Math.max(0.2, 0.55 * tRatio + 0.12));
      const cx = toRX(eps);
      const cy = toRY(val);
      if (i === 0) ctx.moveTo(cx, cy);
      else ctx.lineTo(cx, cy);
    }
    ctx.stroke();
    ctx.restore();

    ctx.fillStyle = pal.ink2;
    ctx.font = '600 11px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('量子统计占据数 f(ε) 对比', splitX + 12, 17);

    ctx.font = '600 10.5px ui-monospace, monospace';
    ctx.fillStyle = pal.emerald;
    ctx.fillText('FD 费米海', rL + 8, rT + 13);
    ctx.fillStyle = pal.crimson;
    ctx.fillText('BE 玻色', rL + 84, rT + 13);
    ctx.fillStyle = pal.amber;
    ctx.fillText('MB 经典', rL + 144, rT + 13);

    ctx.fillStyle = pal.ink3;
    ctx.textAlign = 'center';
    ctx.fillText('ε_F', efX, rB + 14);
    ctx.fillText('能量 ε / ε_F', (rL + rR) * 0.5, height - 4);
    ctx.textAlign = 'right';
    ctx.fillText('1.0', rL - 5, toRY(1.0) + 4);
    ctx.fillText('0.5', rL - 5, toRY(0.5) + 4);
    ctx.fillText('0', rL - 5, rB + 4);

    renderMetrics(shell, [
      { label: '凝聚占比 N₀/N', value: `${(n0Frac * 100).toFixed(1)}%`, tone: n0Frac > 0 ? 'crimson' : '' },
      { label: '热激发占比', value: `${((1 - n0Frac) * 100).toFixed(1)}%`, tone: 'accent' },
      { label: '逸度 z=e^{μ/kT}', value: z.toFixed(3), tone: 'amber' },
      { label: '费米展宽 T/T_F', value: tfRatio.toFixed(2), tone: 'emerald' },
    ]);
  }

  function drawBlackbodyMode(ctx, width, height, pal) {
    const splitX = Math.round(width * 0.28);
    ctx.strokeStyle = pal.grid;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(splitX, 10);
    ctx.lineTo(splitX, height - 10);
    ctx.stroke();

    const [cr, cg, cb] = blackbodyRGB(bbTemp);
    const colStr = `rgb(${cr},${cg},${cb})`;

    // ---- LEFT PANEL: Glowing Blackbody Radiator / Star Color Preview ----
    const lcx = splitX * 0.5;
    const lcy = height * 0.5;
    const discR = Math.min(splitX * 0.34, height * 0.25);

    const halo = ctx.createRadialGradient(lcx, lcy, discR * 0.2, lcx, lcy, discR * 2.1);
    halo.addColorStop(0, colStr);
    halo.addColorStop(0.55, `rgba(${cr},${cg},${cb},0.35)`);
    halo.addColorStop(1, `rgba(${cr},${cg},${cb},0)`);
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(lcx, lcy, discR * 2.1, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = colStr;
    ctx.beginPath();
    ctx.arc(lcx, lcy, discR, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = pal.axis;
    ctx.lineWidth = 1.2;
    ctx.stroke();

    ctx.fillStyle = pal.ink2;
    ctx.font = '600 11px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('黑体辐射色温', lcx, 18);
    ctx.fillStyle = pal.ink;
    ctx.font = '700 12px ui-monospace, monospace';
    ctx.fillText(`${bbTemp} K`, lcx, lcy + discR + 24);
    const wienNm = 2897772 / bbTemp;
    ctx.fillStyle = pal.ink2;
    ctx.font = '600 10.5px ui-monospace, monospace';
    ctx.fillText(`λ_p=${Math.round(wienNm)}nm`, lcx, lcy + discR + 40);

    // ---- RIGHT PANEL: Planck Spectrum vs Classical Rayleigh-Jeans UV Catastrophe ----
    const pL = splitX + 42;
    const pR = width - 16;
    const pT = 30;
    const pB = height - 30;
    const lamMin = 100; // nm
    const lamMax = 2400; // nm
    const toX = (nm) => pL + ((nm - lamMin) / (lamMax - lamMin)) * (pR - pL);

    // Planck radiance B_lambda(nm, T) in normalized units (hc/kB = 1.438777e7 nm*K)
    const C2 = 1.438777e7;
    const planckRaw = (nm, T) => {
      const x = C2 / (nm * T);
      if (x > 120) return 0;
      const lm = nm / 1000; // micron
      return 1 / (Math.pow(lm, 5) * (Math.exp(x) - 1));
    };
    const rjRaw = (nm, T) => {
      const lm = nm / 1000;
      return T / (14387.77 * Math.pow(lm, 4));
    };

    const peakVal = planckRaw(wienNm, bbTemp);
    const yScaleMax = Math.max(1e-6, peakVal * 1.28);
    const toY = (v) => pB - (clamp(v, 0, yScaleMax) / yScaleMax) * (pB - pT);

    // Visible spectrum rainbow band (380 - 750 nm)
    const visL = toX(380);
    const visR = toX(750);
    const nStrips = 36;
    for (let i = 0; i < nStrips; i += 1) {
      const nm = lerp(380, 750, i / nStrips);
      const [rr, gg, bb] = wavelengthToRGB(nm);
      ctx.fillStyle = `rgba(${rr},${gg},${bb},${pal.isDark ? 0.2 : 0.16})`;
      const x0 = toX(nm);
      const x1 = toX(lerp(380, 750, (i + 1) / nStrips));
      ctx.fillRect(x0, pT, x1 - x0 + 0.6, pB - pT);
    }

    // Axes & grid
    ctx.strokeStyle = pal.grid;
    ctx.lineWidth = 1;
    for (let i = 1; i <= 3; i += 1) {
      const gy = pB - (i / 4) * (pB - pT);
      ctx.beginPath();
      ctx.moveTo(pL, gy);
      ctx.lineTo(pR, gy);
      ctx.stroke();
    }
    ctx.strokeStyle = pal.axis;
    ctx.beginPath();
    ctx.moveTo(pL, pT);
    ctx.lineTo(pL, pB);
    ctx.lineTo(pR, pB);
    ctx.stroke();

    // Classical Rayleigh-Jeans curve (UV Catastrophe!)
    ctx.save();
    ctx.setLineDash([5, 3]);
    ctx.strokeStyle = pal.crimson;
    ctx.lineWidth = 1.9;
    ctx.beginPath();
    let rjStarted = false;
    for (let i = 0; i <= 140; i += 1) {
      const nm = lerp(lamMin, lamMax, i / 140);
      const v = rjRaw(nm, bbTemp);
      if (v > yScaleMax * 1.15) continue;
      const px = toX(nm);
      const py = toY(v);
      if (!rjStarted) {
        ctx.moveTo(px, py);
        rjStarted = true;
      } else {
        ctx.lineTo(px, py);
      }
    }
    ctx.stroke();
    ctx.restore();

    // Planck quantum curve with fill
    ctx.fillStyle = pal.accentSoft;
    ctx.strokeStyle = pal.accent;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(pL, pB);
    for (let i = 0; i <= 160; i += 1) {
      const nm = lerp(lamMin, lamMax, i / 160);
      const v = planckRaw(nm, bbTemp);
      ctx.lineTo(toX(nm), toY(v));
    }
    ctx.lineTo(pR, pB);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Wien peak vertical marker
    if (wienNm >= lamMin && wienNm <= lamMax) {
      const wx = toX(wienNm);
      const wy = toY(peakVal);
      ctx.save();
      ctx.setLineDash([3, 3]);
      ctx.strokeStyle = pal.amber;
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(wx, pB);
      ctx.lineTo(wx, wy);
      ctx.stroke();
      ctx.restore();
      ctx.fillStyle = pal.amber;
      ctx.beginPath();
      ctx.arc(wx, wy, 4.4, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = pal.ink2;
    ctx.font = '600 11px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('普朗克量子谱 vs 瑞利-金斯紫外灾变', splitX + 12, 17);

    ctx.font = '600 10.5px ui-monospace, monospace';
    ctx.fillStyle = pal.accent;
    ctx.textAlign = 'right';
    ctx.fillText('— 普朗克 B_λ(T)', pR, pT + 12);
    ctx.fillStyle = pal.crimson;
    ctx.fillText('-- 瑞利-金斯 (紫外发散)', pR, pT + 26);

    ctx.fillStyle = pal.ink3;
    ctx.textAlign = 'center';
    for (const tickNm of [500, 1000, 1500, 2000]) {
      ctx.fillText(`${tickNm}`, toX(tickNm), pB + 14);
    }
    ctx.fillText('波长 λ (nm)', (pL + pR) * 0.5, height - 4);
    ctx.fillStyle = pal.ink2;
    ctx.fillText('可见光', (visL + visR) * 0.5, pB - 6);

    const fluxRatio = Math.pow(bbTemp / 5778, 4);
    const uvRatio = rjRaw(300, bbTemp) / Math.max(1e-9, planckRaw(300, bbTemp));
    renderMetrics(shell, [
      { label: '绝对温度 T', value: `${bbTemp} K`, tone: 'amber' },
      { label: '维恩峰值 λ_peak', value: `${Math.round(wienNm)} nm`, tone: 'accent' },
      { label: '总辐射通量 σT⁴', value: `${fluxRatio.toFixed(2)}× 太阳`, tone: 'emerald' },
      { label: '300nm 经典/量子比', value: uvRatio > 999 ? '>999× (灾变)' : `${uvRatio.toFixed(1)}×`, tone: 'crimson' },
    ]);
  }

  function draw() {
    const { ctx, width, height } = setupCanvasContext(shell.canvas);
    const pal = readThemePalette();
    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = pal.bg;
    ctx.fillRect(0, 0, width, height);
    if (mode === 'bec') drawBecMode(ctx, width, height, pal);
    else drawBlackbodyMode(ctx, width, height, pal);
  }

  let rafId = null;
  let lastTs = 0;
  let alive = true;
  const tick = (ts) => {
    if (!alive) return;
    const dt = lastTs ? clamp((ts - lastTs) / 1000, 0.004, 0.04) : 0.016;
    lastTs = ts;
    if (!paused) phaseT += dt;
    draw();
    rafId = requestAnimationFrame(tick);
  };

  const modeBtns = Array.from(shell.controlsEl.querySelectorAll('[data-mode]'));
  const trIn = shell.controlsEl.querySelector('[data-c="tr"]');
  const tfrIn = shell.controlsEl.querySelector('[data-c="tfr"]');
  const bbtIn = shell.controlsEl.querySelector('[data-c="bbt"]');
  const bbBtns = Array.from(shell.controlsEl.querySelectorAll('[data-bb]'));
  const pauseBtn = shell.controlsEl.querySelector('[data-c="pause"]');

  modeBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      mode = btn.dataset.mode;
      modeBtns.forEach((b) => b.classList.toggle('is-active', b === btn));
      updateVisibility();
      draw();
    });
  });
  trIn.addEventListener('input', () => {
    tRatio = Number(trIn.value);
    shell.controlsEl.querySelector('[data-v="tr"]').textContent = tRatio.toFixed(2);
  });
  tfrIn.addEventListener('input', () => {
    tfRatio = Number(tfrIn.value);
    shell.controlsEl.querySelector('[data-v="tfr"]').textContent = tfRatio.toFixed(2);
  });
  bbtIn.addEventListener('input', () => {
    bbTemp = Number(bbtIn.value);
    shell.controlsEl.querySelector('[data-v="bbt"]').textContent = `${bbTemp}K`;
    bbBtns.forEach((b) => b.classList.remove('is-active'));
  });
  bbBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      bbTemp = Number(btn.dataset.bb);
      bbtIn.value = String(bbTemp);
      shell.controlsEl.querySelector('[data-v="bbt"]').textContent = `${bbTemp}K`;
      bbBtns.forEach((b) => b.classList.toggle('is-active', b === btn));
    });
  });
  pauseBtn.addEventListener('click', () => {
    paused = !paused;
    pauseBtn.textContent = paused ? '继续' : '暂停';
    pauseBtn.classList.toggle('is-active', paused);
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
// 7. soliton_turing — KdV 双孤立子弹性碰撞与图灵反应-扩散斑图
// ============================================================================
function mountSolitonTuring(containerEl) {
  const FORMULA_KDV =
    'u_t + 6uu_x + u_{xxx} = 0,\\quad u(x,t)=2\\partial_x^2\\ln\\!\\left(1+e^{\\theta_1}+e^{\\theta_2}+A_{12}e^{\\theta_1+\\theta_2}\\right),\\quad \\Delta x_1=\\frac{2}{k_1}\\ln\\frac{k_1+k_2}{k_1-k_2}';
  const FORMULA_TURING =
    'u_t=D_u\\nabla^2 u + A-(B+1)u+u^2v,\\quad v_t=D_v\\nabla^2 v + Bu-u^2v,\\quad \\frac{D_v}{D_u}>\\frac{A^2}{(\\sqrt{B}-1)^2}';

  const shell = createLabShell(containerEl, {
    title: 'KdV 双孤立子弹性碰撞与图灵反应-扩散斑图',
    badge: 'AST-05 · KdV 孤立子 / 非线性自组织',
    formula: FORMULA_KDV,
    hint: '切换「KdV 双孤子」与「图灵斑图」：高快孤子追上并穿过矮慢孤子后振幅与波速完全保持不变，仅留下特征前移/后移相移 Δx；布鲁塞尔反应-扩散系统中当抑制剂/激活剂扩散比 D_v/D_u 超过临界阈值时，色散关系 Re λ(q)>0 触发自发对称破缺斑图。',
  });

  let mode = 'kdv'; // 'kdv' | 'turing'
  let k1 = 1.78;
  let k2 = 0.95;
  let kdvT = -3.6;
  let paused = false;

  // Turing Brusselator PDE state (48 x 48 periodic lattice)
  const GRID_N = 48;
  const A_BRUS = 2.0;
  let B_BRUS = 4.35;
  let diffRatio = 7.5; // D_v / D_u
  const Du = 0.08;
  let uGrid = new Float32Array(GRID_N * GRID_N);
  let vGrid = new Float32Array(GRID_N * GRID_N);
  let uNext = new Float32Array(GRID_N * GRID_N);
  let vNext = new Float32Array(GRID_N * GRID_N);
  let turingSteps = 0;
  let turingSeed = 9001;

  // Offscreen canvas for crisp Turing heatmap rendering
  const offCanvas = typeof document !== 'undefined' ? document.createElement('canvas') : null;
  if (offCanvas) {
    offCanvas.width = GRID_N;
    offCanvas.height = GRID_N;
  }

  function stepTuring(nSteps) {
    const Dv = Du * diffRatio;
    const dt = 0.014;
    const N = GRID_N;
    for (let s = 0; s < nSteps; s += 1) {
      for (let y = 0; y < N; y += 1) {
        const row = y * N;
        const rowM = ((y + N - 1) % N) * N;
        const rowP = ((y + 1) % N) * N;
        for (let x = 0; x < N; x += 1) {
          const xm = (x + N - 1) % N;
          const xp = (x + 1) % N;
          const idx = row + x;
          const ui = uGrid[idx];
          const vi = vGrid[idx];
          const lu = uGrid[row + xm] + uGrid[row + xp] + uGrid[rowM + x] + uGrid[rowP + x] - 4 * ui;
          const lv = vGrid[row + xm] + vGrid[row + xp] + vGrid[rowM + x] + vGrid[rowP + x] - 4 * vi;
          const u2v = ui * ui * vi;
          uNext[idx] = clamp(ui + dt * (Du * lu + A_BRUS - (B_BRUS + 1) * ui + u2v), 0.02, 12);
          vNext[idx] = clamp(vi + dt * (Dv * lv + B_BRUS * ui - u2v), 0.02, 12);
        }
      }
      const tu = uGrid;
      uGrid = uNext;
      uNext = tu;
      const tv = vGrid;
      vGrid = vNext;
      vNext = tv;
      turingSteps += 1;
    }
  }

  function resetTuring() {
    turingSeed += 29;
    const rand = mulberry32(turingSeed);
    turingSteps = 0;
    const vStar = B_BRUS / A_BRUS;
    for (let i = 0; i < GRID_N * GRID_N; i += 1) {
      uGrid[i] = A_BRUS + (rand() - 0.5) * 0.24;
      vGrid[i] = vStar + (rand() - 0.5) * 0.24;
    }
    // Pre-warm slightly so pattern emergence is immediately visible
    stepTuring(120);
  }

  // Exact overflow-safe Hirota 2-soliton solution of u_t + 6 u u_x + u_xxx = 0
  function kdvTwoSoliton(x, t) {
    const ka = Math.max(k1, k2 + 0.12);
    const kb = Math.min(k2, ka - 0.12);
    const x10 = 0;
    const x20 = 0;
    const th1 = ka * (x - x10) - ka * ka * ka * t;
    const th2 = kb * (x - x20) - kb * kb * kb * t;
    const ratio = (ka - kb) / (ka + kb);
    const lnA12 = 2 * Math.log(Math.max(1e-6, ratio));

    const m = Math.max(0, th1, th2, th1 + th2 + lnA12);
    const w0 = Math.exp(-m);
    const w1 = Math.exp(th1 - m);
    const w2 = Math.exp(th2 - m);
    const w12 = Math.exp(th1 + th2 + lnA12 - m);

    const F = w0 + w1 + w2 + w12;
    const Fx = ka * w1 + kb * w2 + (ka + kb) * w12;
    const Fxx = ka * ka * w1 + kb * kb * w2 + (ka + kb) * (ka + kb) * w12;
    return (2 * (F * Fxx - Fx * Fx)) / (F * F);
  }

  function turingDispersionRe(q) {
    // Jacobian of Brusselator with diffusion:
    // J(q) = [[B-1 - Du*q^2, A^2], [-B, -A^2 - Dv*q^2]]
    const q2 = q * q;
    const Dv = Du * diffRatio;
    const j11 = B_BRUS - 1 - Du * q2;
    const j22 = -A_BRUS * A_BRUS - Dv * q2;
    const tr = j11 + j22;
    const det = j11 * j22 + A_BRUS * A_BRUS * B_BRUS;
    const disc = tr * tr - 4 * det;
    if (disc >= 0) return 0.5 * (tr + Math.sqrt(disc));
    return 0.5 * tr;
  }

  shell.controlsEl.innerHTML = `
    <div class="af-sb-presets">
      <button type="button" class="af-sb-btn is-active" data-mode="kdv">KdV 双孤子</button>
      <button type="button" class="af-sb-btn" data-mode="turing">图灵斑图</button>
    </div>
    <div class="af-sb-ctrl" data-grp="kdv">
      <label>快孤子波数 k₁</label>
      <input type="range" min="1.35" max="2.15" step="0.02" value="${k1}" data-c="k1">
      <span class="af-sb-val" data-v="k1">${k1.toFixed(2)}</span>
    </div>
    <div class="af-sb-ctrl" data-grp="kdv">
      <label>慢孤子波数 k₂</label>
      <input type="range" min="0.65" max="1.20" step="0.02" value="${k2}" data-c="k2">
      <span class="af-sb-val" data-v="k2">${k2.toFixed(2)}</span>
    </div>
    <div class="af-sb-ctrl" data-grp="turing" style="display:none">
      <label>扩散比 D_v/D_u</label>
      <input type="range" min="2.0" max="14.0" step="0.2" value="${diffRatio}" data-c="dr">
      <span class="af-sb-val" data-v="dr">${diffRatio.toFixed(1)}</span>
    </div>
    <div class="af-sb-ctrl" data-grp="turing" style="display:none">
      <label>反应参数 B</label>
      <input type="range" min="3.90" max="4.75" step="0.05" value="${B_BRUS}" data-c="bbrus">
      <span class="af-sb-val" data-v="bbrus">${B_BRUS.toFixed(2)}</span>
    </div>
    <div class="af-sb-presets">
      <button type="button" class="af-sb-btn" data-c="reset">重置</button>
      <button type="button" class="af-sb-btn" data-c="pause">暂停</button>
    </div>
  `;

  function updateVisibility() {
    shell.controlsEl.querySelectorAll('[data-grp="kdv"]').forEach((el) => {
      el.style.display = mode === 'kdv' ? '' : 'none';
    });
    shell.controlsEl.querySelectorAll('[data-grp="turing"]').forEach((el) => {
      el.style.display = mode === 'turing' ? '' : 'none';
    });
    shell.setFormula(mode === 'kdv' ? FORMULA_KDV : FORMULA_TURING);
  }

  function drawKdv(ctx, width, height, pal) {
    const splitX = Math.round(width * 0.62);
    ctx.strokeStyle = pal.grid;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(splitX, 10);
    ctx.lineTo(splitX, height - 10);
    ctx.stroke();

    const ka = Math.max(k1, k2 + 0.12);
    const kb = Math.min(k2, ka - 0.12);
    const amp1 = 0.5 * ka * ka;
    const amp2 = 0.5 * kb * kb;
    const c1 = ka * ka;
    const c2 = kb * kb;
    const dx1 = (2 / ka) * Math.log((ka + kb) / (ka - kb)); // forward shift of tall soliton
    const dx2 = -(2 / kb) * Math.log((ka + kb) / (ka - kb)); // backward shift of short soliton

    // ---- LEFT PANEL: Live KdV 2-Soliton Waveform u(x,t) + Phase Shift Bracket ----
    const pL = 22;
    const pR = splitX - 14;
    const pT = 32;
    const pB = height - 28;
    const xMin = -14;
    const xMax = 14;
    const uMax = Math.max(2.6, amp1 * 1.25);
    const toX = (x) => pL + ((x - xMin) / (xMax - xMin)) * (pR - pL);
    const toY = (u) => pB - (clamp(u, 0, uMax) / uMax) * (pB - pT);

    ctx.strokeStyle = pal.grid;
    ctx.lineWidth = 1;
    for (let i = 1; i <= 3; i += 1) {
      const gy = pB - (i / 4) * (pB - pT);
      ctx.beginPath();
      ctx.moveTo(pL, gy);
      ctx.lineTo(pR, gy);
      ctx.stroke();
    }
    ctx.strokeStyle = pal.axis;
    ctx.beginPath();
    ctx.moveTo(pL, pT);
    ctx.lineTo(pL, pB);
    ctx.lineTo(pR, pB);
    ctx.stroke();

    // Ghost "unperturbed" pre-collision extrapolation of tall soliton so Δx1 is visible after collision!
    const x1Free = c1 * kdvT;
    const x1Shifted = x1Free + dx1;
    const x2Free = c2 * kdvT;
    const x2Shifted = x2Free + dx2;

    if (kdvT > 0.7) {
      ctx.save();
      ctx.setLineDash([4, 3]);
      ctx.strokeStyle = pal.ink3;
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      for (let i = 0; i <= 140; i += 1) {
        const x = lerp(xMin, xMax, i / 140);
        const s1 = amp1 / Math.pow(Math.cosh(0.5 * ka * (x - x1Free)), 2);
        const px = toX(x);
        const py = toY(s1);
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
      ctx.restore();

      // Phase-shift annotation arrow between free peak and shifted peak
      if (x1Shifted < xMax - 1.2 && x1Free > xMin + 1) {
        const by = toY(amp1) - 10;
        drawArrow(ctx, toX(x1Free), by, toX(x1Shifted), by, pal.amber, 5.5, 1.8);
        ctx.fillStyle = pal.amber;
        ctx.font = '700 10.5px ui-monospace, monospace';
        ctx.textAlign = 'center';
        ctx.fillText(`+Δx₁=${dx1.toFixed(2)}`, (toX(x1Free) + toX(x1Shifted)) * 0.5, by - 5);
      }
    }

    // Exact Hirota 2-soliton waveform u(x,t)
    ctx.fillStyle = pal.accentSoft;
    ctx.strokeStyle = pal.accent;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(pL, pB);
    const N = 220;
    for (let i = 0; i <= N; i += 1) {
      const x = lerp(xMin, xMax, i / N);
      const u = kdvTwoSoliton(x, kdvT);
      ctx.lineTo(toX(x), toY(u));
    }
    ctx.lineTo(pR, pB);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = pal.ink2;
    ctx.font = '600 11px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('KdV 精确双孤子弹性碰撞 u(x,t) (虚线: 无相移参考)', 12, 17);
    ctx.fillStyle = pal.ink3;
    ctx.font = '600 10.5px ui-monospace, monospace';
    ctx.textAlign = 'center';
    ctx.fillText('空间坐标 x', (pL + pR) * 0.5, height - 6);

    // ---- RIGHT PANEL: Space-Time (x, t) Worldlines Showing Exact Phase Shift ----
    const rL = splitX + 30;
    const rR = width - 14;
    const rT = 30;
    const rB = height - 28;
    const tMin = -3.6;
    const tMax = 3.6;
    const toSX = (x) => rL + ((clamp(x, xMin, xMax) - xMin) / (xMax - xMin)) * (rR - rL);
    const toST = (t) => rB - ((t - tMin) / (tMax - tMin)) * (rB - rT);

    ctx.strokeStyle = pal.axis;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(rL, rT);
    ctx.lineTo(rL, rB);
    ctx.lineTo(rR, rB);
    ctx.stroke();

    // Unshifted dashed reference lines
    ctx.save();
    ctx.setLineDash([3, 3]);
    ctx.strokeStyle = pal.ink3;
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(toSX(c1 * tMin), toST(tMin));
    ctx.lineTo(toSX(c1 * tMax), toST(tMax));
    ctx.moveTo(toSX(c2 * tMin), toST(tMin));
    ctx.lineTo(toSX(c2 * tMax), toST(tMax));
    ctx.stroke();
    ctx.restore();

    // True shifted asymptotic worldlines (smooth tanh transition through interaction vertex)
    const drawWorldline = (vel, shift, color) => {
      ctx.strokeStyle = color;
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      for (let i = 0; i <= 70; i += 1) {
        const t = lerp(tMin, tMax, i / 70);
        const s = 0.5 * (1 + Math.tanh(t * 1.9));
        const x = vel * t + shift * s;
        if (x < xMin || x > xMax) continue;
        const px = toSX(x);
        const py = toST(t);
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
    };
    drawWorldline(c1, dx1, pal.crimson);
    drawWorldline(c2, dx2, pal.emerald);

    // Current time horizontal slice line
    const curTY = toST(kdvT);
    ctx.strokeStyle = pal.amber;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(rL, curTY);
    ctx.lineTo(rR, curTY);
    ctx.stroke();

    ctx.fillStyle = pal.ink2;
    ctx.font = '600 11px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('时空世界线 (x, t) 与相移', splitX + 12, 17);
    ctx.fillStyle = pal.ink3;
    ctx.font = '600 10.5px ui-monospace, monospace';
    ctx.textAlign = 'center';
    ctx.fillText('x', (rL + rR) * 0.5, height - 6);
    ctx.textAlign = 'right';
    ctx.fillText('t', rL - 5, rT + 8);

    const stage = kdvT < -0.7 ? '追及逼近' : kdvT <= 0.7 ? '非线性融合' : '弹性穿透 (相移完成)';
    renderMetrics(shell, [
      { label: '孤子振幅 a₁ / a₂', value: `${amp1.toFixed(2)} / ${amp2.toFixed(2)}`, tone: 'accent' },
      { label: '快孤子前移 Δx₁', value: `+${dx1.toFixed(2)}`, tone: 'crimson' },
      { label: '慢孤子后移 Δx₂', value: `${dx2.toFixed(2)}`, tone: 'emerald' },
      { label: '碰撞阶段', value: stage, tone: 'amber' },
    ]);
  }

  function drawTuring(ctx, width, height, pal) {
    const splitX = Math.round(width * 0.52);
    ctx.strokeStyle = pal.grid;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(splitX, 10);
    ctx.lineTo(splitX, height - 10);
    ctx.stroke();

    // ---- LEFT PANEL: Live 2D Turing Pattern Field u(x,y) ----
    const boxSize = Math.min(splitX - 30, height - 42);
    const bx = Math.round((splitX - boxSize) * 0.5);
    const by = Math.round(24 + (height - 34 - boxSize) * 0.5);

    let uMin = 1e9;
    let uMax = -1e9;
    for (let i = 0; i < uGrid.length; i += 1) {
      if (uGrid[i] < uMin) uMin = uGrid[i];
      if (uGrid[i] > uMax) uMax = uGrid[i];
    }
    const contrast = uMax - uMin;

    if (offCanvas) {
      const octx = offCanvas.getContext('2d');
      const img = octx.createImageData(GRID_N, GRID_N);
      const data = img.data;
      const lo = contrast > 0.12 ? uMin : A_BRUS - 0.5;
      const span = contrast > 0.12 ? contrast : 1.0;
      for (let i = 0; i < GRID_N * GRID_N; i += 1) {
        const t = clamp((uGrid[i] - lo) / span, 0, 1);
        let r;
        let g;
        let b;
        if (pal.isDark) {
          // Deep obsidian -> cyan -> bright amber/white
          r = Math.round(lerp(17, 250, Math.pow(t, 1.5)));
          g = Math.round(lerp(24, 214, Math.pow(t, 0.9)));
          b = Math.round(lerp(42, 165, Math.sin(t * Math.PI * 0.85)));
        } else {
          // Warm paper -> deep teal/indigo ink
          r = Math.round(lerp(247, 14, Math.pow(t, 1.1)));
          g = Math.round(lerp(244, 96, Math.pow(t, 1.05)));
          b = Math.round(lerp(236, 128, Math.pow(t, 0.95)));
        }
        const p = i * 4;
        data[p] = r;
        data[p + 1] = g;
        data[p + 2] = b;
        data[p + 3] = 255;
      }
      octx.putImageData(img, 0, 0);
      ctx.save();
      ctx.imageSmoothingEnabled = true;
      ctx.drawImage(offCanvas, bx, by, boxSize, boxSize);
      ctx.restore();
    }
    ctx.strokeStyle = pal.axis;
    ctx.lineWidth = 1.2;
    ctx.strokeRect(bx, by, boxSize, boxSize);

    ctx.fillStyle = pal.ink2;
    ctx.font = '600 11px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('二维反应-扩散图灵斑图 u(x,y)', 12, 17);

    // ---- RIGHT PANEL: Analytical Turing Dispersion Relation Re λ(q) ----
    const pL = splitX + 40;
    const pR = width - 16;
    const pT = 32;
    const pB = height - 30;
    const qMax = 4.2;
    const yMin = -1.8;
    const yMax = 1.4;
    const toRX = (q) => pL + (q / qMax) * (pR - pL);
    const toRY = (lam) => pB - ((clamp(lam, yMin, yMax) - yMin) / (yMax - yMin)) * (pB - pT);

    // Zero stability line Re λ = 0
    const y0 = toRY(0);
    ctx.fillStyle = pal.crimsonSoft;
    ctx.fillRect(pL, pT, pR - pL, Math.max(0, y0 - pT));

    ctx.strokeStyle = pal.axis;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(pL, pT);
    ctx.lineTo(pL, pB);
    ctx.lineTo(pR, pB);
    ctx.stroke();

    ctx.save();
    ctx.setLineDash([4, 3]);
    ctx.strokeStyle = pal.amber;
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(pL, y0);
    ctx.lineTo(pR, y0);
    ctx.stroke();
    ctx.restore();

    // Dispersion curve Re λ(q)
    let maxLam = -99;
    let qStar = 0;
    ctx.strokeStyle = pal.accent;
    ctx.lineWidth = 2.3;
    ctx.beginPath();
    for (let i = 0; i <= 120; i += 1) {
      const q = (i / 120) * qMax;
      const lam = turingDispersionRe(q);
      if (lam > maxLam) {
        maxLam = lam;
        qStar = q;
      }
      const px = toRX(q);
      const py = toRY(lam);
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();

    // Peak unstable mode marker
    if (maxLam > 0) {
      ctx.fillStyle = pal.crimson;
      ctx.beginPath();
      ctx.arc(toRX(qStar), toRY(maxLam), 4.5, 0, Math.PI * 2);
      ctx.fill();
    }

    const dc = (A_BRUS * A_BRUS) / Math.pow(Math.sqrt(B_BRUS) - 1, 2);
    const unstable = diffRatio > dc;

    ctx.fillStyle = pal.ink2;
    ctx.font = '600 11px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('图灵失稳色散关系 Re λ(q)', splitX + 12, 17);

    ctx.font = '600 10.5px ui-monospace, monospace';
    ctx.fillStyle = pal.crimson;
    ctx.textAlign = 'right';
    ctx.fillText('失稳区 Re λ > 0', pR - 4, pT + 13);
    ctx.fillStyle = pal.ink3;
    ctx.fillText('0', pL - 5, y0 + 4);
    ctx.textAlign = 'center';
    ctx.fillText('波数 q →', (pL + pR) * 0.5, height - 6);

    renderMetrics(shell, [
      { label: '扩散比 D_v/D_u', value: `${diffRatio.toFixed(1)} (临界 ${dc.toFixed(2)})`, tone: unstable ? 'crimson' : 'emerald' },
      { label: '最大增长率 λ_max', value: `${maxLam >= 0 ? '+' : ''}${maxLam.toFixed(2)}`, tone: maxLam > 0 ? 'crimson' : 'accent' },
      { label: '主导波数 q*', value: maxLam > 0 ? qStar.toFixed(2) : '无失稳模', tone: 'amber' },
      { label: '斑图对比度 Δu', value: contrast.toFixed(2) },
    ]);
  }

  function draw() {
    const { ctx, width, height } = setupCanvasContext(shell.canvas);
    const pal = readThemePalette();
    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = pal.bg;
    ctx.fillRect(0, 0, width, height);
    if (mode === 'kdv') drawKdv(ctx, width, height, pal);
    else drawTuring(ctx, width, height, pal);
  }

  let rafId = null;
  let lastTs = 0;
  let alive = true;
  const tick = (ts) => {
    if (!alive) return;
    const dt = lastTs ? clamp((ts - lastTs) / 1000, 0.004, 0.04) : 0.016;
    lastTs = ts;
    if (!paused) {
      if (mode === 'kdv') {
        kdvT += dt * 1.15;
        if (kdvT > 3.6) kdvT = -3.6;
      } else {
        stepTuring(10);
      }
    }
    draw();
    rafId = requestAnimationFrame(tick);
  };

  const modeBtns = Array.from(shell.controlsEl.querySelectorAll('[data-mode]'));
  const k1In = shell.controlsEl.querySelector('[data-c="k1"]');
  const k2In = shell.controlsEl.querySelector('[data-c="k2"]');
  const drIn = shell.controlsEl.querySelector('[data-c="dr"]');
  const bbIn = shell.controlsEl.querySelector('[data-c="bbrus"]');
  const resetBtn = shell.controlsEl.querySelector('[data-c="reset"]');
  const pauseBtn = shell.controlsEl.querySelector('[data-c="pause"]');

  modeBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      mode = btn.dataset.mode;
      modeBtns.forEach((b) => b.classList.toggle('is-active', b === btn));
      updateVisibility();
      if (mode === 'kdv') kdvT = -3.6;
      else if (turingSteps === 0) resetTuring();
      draw();
    });
  });
  k1In.addEventListener('input', () => {
    k1 = Number(k1In.value);
    shell.controlsEl.querySelector('[data-v="k1"]').textContent = k1.toFixed(2);
  });
  k2In.addEventListener('input', () => {
    k2 = Number(k2In.value);
    shell.controlsEl.querySelector('[data-v="k2"]').textContent = k2.toFixed(2);
  });
  drIn.addEventListener('input', () => {
    diffRatio = Number(drIn.value);
    shell.controlsEl.querySelector('[data-v="dr"]').textContent = diffRatio.toFixed(1);
    resetTuring();
  });
  bbIn.addEventListener('input', () => {
    B_BRUS = Number(bbIn.value);
    shell.controlsEl.querySelector('[data-v="bbrus"]').textContent = B_BRUS.toFixed(2);
    resetTuring();
  });
  resetBtn.addEventListener('click', () => {
    if (mode === 'kdv') kdvT = -3.6;
    else resetTuring();
  });
  pauseBtn.addEventListener('click', () => {
    paused = !paused;
    pauseBtn.textContent = paused ? '继续' : '暂停';
    pauseBtn.classList.toggle('is-active', paused);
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
// Export Registry of 7 Extended Classical / EM / Stat / Nonlinear Physics Labs
// ============================================================================
export const EXT_CLASSICAL_LABS = {
  newton_collision: {
    title: '二维动量守恒碰撞与开普勒面积律',
    badge: 'MEC-01 · 碰撞守恒 / 开普勒面积律',
    mount: mountNewtonCollision,
  },
  rigid_gyro: {
    title: '欧拉刚体自由转动与贾尼别科夫效应',
    badge: 'MEC-05 · 欧拉刚体 / 贾尼别科夫效应',
    mount: mountRigidGyro,
  },
  aharonov_bohm: {
    title: '阿哈罗诺夫-玻姆效应与规范势拓扑相位',
    badge: 'EM-04 · 规范势 / AB 拓扑相位',
    mount: mountAharonovBohm,
  },
  laser_cavity: {
    title: '受激辐射、粒子数反转与激光阈值谐振腔',
    badge: 'EM-05 · 受激辐射 / 激光阈值谐振腔',
    mount: mountLaserCavity,
  },
  brownian_fdt: {
    title: '朗之万随机动力学与爱因斯坦涨落-耗散定理',
    badge: 'THM-04 · 朗之万方程 / 涨落耗散',
    mount: mountBrownianFdt,
  },
  quantum_stats_bec: {
    title: '量子统计：玻色-爱因斯坦凝聚与黑体辐射',
    badge: 'THM-05 · 量子统计 / 费米海与 BEC',
    mount: mountQuantumStatsBec,
  },
  soliton_turing: {
    title: 'KdV 双孤立子弹性碰撞与图灵反应-扩散斑图',
    badge: 'AST-05 · KdV 孤立子 / 非线性自组织',
    mount: mountSolitonTuring,
  },
};
