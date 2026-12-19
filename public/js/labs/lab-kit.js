// 格物天枢 · QuantaForge — Shared Interactive Physics Simulation Lab Kit
// Provides unified Dual-Theme Canvas Palette (Warm Paper / Linear Obsidian), High-DPR Setup,
// PRNG, Resize/Theme Observers, and Editorial Lab Card Shell

import { renderLatex } from '../math-render.js';

const STYLE_ID = 'quantaforge-sandbox-styles';

export function ensureSandboxStyles() {
  if (typeof document === 'undefined' || document.getElementById(STYLE_ID)) return;
  const style = document.createElement('style');
  style.id = STYLE_ID;
  style.textContent = `
    .af-sb-card {
      background: var(--v10-surface, var(--af-surface, #FFFFFF));
      border: 1px solid var(--v10-border-strong, var(--af-border-strong, rgba(24,24,27,0.14)));
      border-radius: 14px;
      box-shadow: var(--v10-shadow-sm, var(--af-shadow-sm, 0 2px 12px rgba(20,20,22,0.05)));
      overflow: hidden;
      display: flex;
      flex-direction: column;
      color: var(--v10-ink, var(--af-ink, #141416));
      font-family: inherit;
      min-width: 0;
    }
    .af-sb-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px 12px;
      padding: 10px 14px;
      border-bottom: 1px solid var(--v10-border, var(--af-border, rgba(24,24,27,0.08)));
      background: var(--v10-surface-2, var(--af-surface-2, #F1EFEA));
      flex-wrap: wrap;
    }
    .af-sb-head-title {
      font-size: 12.5px;
      font-weight: 700;
      color: var(--v10-ink, var(--af-ink, #141416));
      line-height: 1.35;
    }
    .af-sb-tabs {
      display: flex;
      gap: 4px;
      flex-wrap: wrap;
    }
    .af-sb-tab {
      appearance: none;
      border: 1px solid transparent;
      background: transparent;
      color: var(--v10-ink-2, var(--af-ink-2, #5A5A66));
      font-size: 12px;
      font-weight: 600;
      padding: 5px 10px;
      border-radius: 8px;
      cursor: pointer;
      transition: background 140ms ease, color 140ms ease, border-color 140ms ease;
      white-space: nowrap;
    }
    .af-sb-tab:hover {
      color: var(--v10-ink, var(--af-ink, #141416));
      background: var(--v10-surface-hover, rgba(24,24,27,0.05));
    }
    .af-sb-tab.is-active {
      background: var(--v10-surface, var(--af-surface, #FFFFFF));
      color: var(--v10-accent, var(--af-accent, #0E7490));
      border-color: var(--v10-accent-border, rgba(14,116,144,0.30));
      box-shadow: var(--v10-shadow-xs, 0 1px 2px rgba(0,0,0,0.04));
    }
    .af-sb-badge {
      font-size: 11px;
      font-weight: 600;
      color: var(--v10-ink-3, var(--af-ink-3, #838390));
      letter-spacing: 0.02em;
      white-space: nowrap;
    }
    .af-sb-stage {
      position: relative;
      width: 100%;
      height: 256px;
      background: var(--v10-surface, var(--af-surface, #FFFFFF));
      overflow: hidden;
    }
    .af-sb-stage--tall {
      height: 280px;
    }
    .af-sb-stage--lab {
      height: 320px;
    }
    .af-sb-canvas {
      display: block;
      width: 100%;
      height: 100%;
      touch-action: none;
    }
    .af-sb-overlay-canvas {
      position: absolute;
      inset: 0;
      display: block;
      width: 100%;
      height: 100%;
      pointer-events: none;
      z-index: 3;
    }
    .af-sb-cf-bar {
      border-top: 1px solid var(--v10-border, var(--af-border, rgba(24,24,27,0.08)));
      background: var(--v10-surface-2, var(--af-surface-2, #F1EFEA));
    }
    .af-sb-cf-bar[hidden] {
      display: none;
    }
    .af-sb-drag-tip {
      position: absolute;
      right: 10px;
      bottom: 8px;
      pointer-events: none;
      font-size: 10.5px;
      font-weight: 600;
      padding: 3px 8px;
      border-radius: 999px;
      background: var(--v10-surface-2, var(--af-surface-2, #F1EFEA));
      color: var(--v10-ink-2, var(--af-ink-2, #5A5A66));
      border: 1px solid var(--v10-border-strong, rgba(24,24,27,0.12));
      opacity: 0.92;
    }
    .af-sb-controls {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 10px 14px;
      padding: 10px 14px;
      border-top: 1px solid var(--v10-border, var(--af-border, rgba(24,24,27,0.08)));
      background: var(--v10-surface, var(--af-surface, #FFFFFF));
    }
    .af-sb-ctrl {
      display: flex;
      align-items: center;
      gap: 8px;
      flex: 1 1 160px;
      min-width: 136px;
      font-size: 12px;
      color: var(--v10-ink-2, var(--af-ink-2, #5A5A66));
    }
    .af-sb-ctrl label {
      white-space: nowrap;
      font-weight: 500;
    }
    .af-sb-ctrl input[type="range"] {
      flex: 1;
      min-width: 68px;
      accent-color: var(--v10-accent, var(--af-accent, #0E7490));
      cursor: pointer;
    }
    .af-sb-val {
      font-variant-numeric: tabular-nums;
      font-weight: 700;
      color: var(--v10-ink, var(--af-ink, #141416));
      min-width: 42px;
      text-align: right;
      font-size: 12px;
    }
    .af-sb-presets {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 6px;
    }
    .af-sb-btn {
      appearance: none;
      border: 1px solid var(--v10-border-strong, rgba(24,24,27,0.14));
      background: var(--v10-surface-2, var(--af-surface-2, #F1EFEA));
      color: var(--v10-ink, var(--af-ink, #141416));
      font-size: 12px;
      font-weight: 600;
      padding: 5px 10px;
      border-radius: 8px;
      cursor: pointer;
      white-space: nowrap;
      transition: border-color 140ms ease, background 140ms ease, color 140ms ease;
    }
    .af-sb-btn:hover {
      border-color: var(--v10-accent-border, rgba(14,116,144,0.36));
      color: var(--v10-accent, var(--af-accent, #0E7490));
    }
    .af-sb-btn.is-active,
    .af-sb-btn.is-on {
      background: var(--v10-accent-soft, rgba(14,116,144,0.12));
      border-color: var(--v10-accent-border, rgba(14,116,144,0.38));
      color: var(--v10-accent, var(--af-accent, #0E7490));
    }
    .af-sb-footer {
      display: flex;
      flex-direction: column;
      gap: 8px;
      padding: 10px 14px 12px;
      border-top: 1px solid var(--v10-border, var(--af-border, rgba(24,24,27,0.08)));
      background: var(--v10-surface-2, var(--af-surface-2, #F1EFEA));
    }
    .af-sb-metrics {
      display: flex;
      flex-wrap: wrap;
      gap: 6px 14px;
      align-items: center;
      font-size: 12px;
      color: var(--v10-ink-2, var(--af-ink-2, #5A5A66));
    }
    .af-sb-metric strong {
      color: var(--v10-ink, var(--af-ink, #141416));
      font-variant-numeric: tabular-nums;
      margin-left: 4px;
    }
    .af-sb-metric--accent strong { color: var(--v10-accent, var(--af-accent, #0E7490)); }
    .af-sb-metric--emerald strong { color: var(--v10-emerald, #0F766E); }
    .af-sb-metric--amber strong { color: var(--v10-amber, #B45309); }
    .af-sb-metric--crimson strong { color: var(--v10-crimson, #BE123C); }
    .af-sb-formula-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      flex-wrap: wrap;
      font-size: 12px;
    }
    .af-sb-formula {
      overflow-x: auto;
      max-width: 100%;
      color: var(--v10-ink, var(--af-ink, #141416));
    }
    .af-sb-hint {
      font-size: 11.5px;
      color: var(--v10-ink-3, var(--af-ink-3, #838390));
      line-height: 1.48;
    }
    @media (max-width: 640px) {
      .af-sb-stage--lab {
        height: 286px;
      }
      .af-sb-head {
        padding: 9px 11px;
      }
      .af-sb-controls {
        padding: 9px 11px;
        gap: 8px 10px;
      }
      .af-sb-footer {
        padding: 9px 11px 11px;
      }
    }
  `;
  document.head.appendChild(style);
}

export function readThemePalette() {
  const root = typeof document !== 'undefined' ? document.documentElement : null;
  const isDark = root?.dataset?.theme === 'dark' || root?.classList?.contains('dark');
  const cs = typeof getComputedStyle === 'function' && root ? getComputedStyle(root) : null;
  const get = (props, lightFb, darkFb) => {
    if (cs) {
      const list = Array.isArray(props) ? props : [props];
      for (const prop of list) {
        const val = cs.getPropertyValue(prop).trim();
        if (val) return val;
      }
    }
    return isDark ? darkFb : lightFb;
  };
  return {
    isDark,
    bg: get(['--v10-surface', '--af-surface'], '#FFFFFF', '#11131B'),
    bgSubtle: get(['--v10-surface-2', '--af-surface-2'], '#F1EFEA', '#171A25'),
    grid: isDark ? 'rgba(255, 255, 255, 0.075)' : 'rgba(20, 20, 22, 0.07)',
    axis: isDark ? 'rgba(255, 255, 255, 0.25)' : 'rgba(20, 20, 22, 0.24)',
    ink: get(['--v10-ink', '--af-ink'], '#141416', '#F4F4F6'),
    ink2: get(['--v10-ink-2', '--af-ink-2'], '#5A5A66', '#94A3B8'),
    ink3: get(['--v10-ink-3', '--af-ink-3'], '#838390', '#64748B'),
    accent: get(['--v10-accent', '--af-accent'], '#0E7490', '#38BDF8'),
    accentSoft: get(['--v10-accent-soft', '--af-accent-soft'], 'rgba(14,116,144,0.13)', 'rgba(56,189,248,0.18)'),
    emerald: get(['--v10-emerald', '--af-emerald'], '#0F766E', '#2DD4BF'),
    emeraldSoft: get(['--af-emerald-soft'], 'rgba(15,118,110,0.12)', 'rgba(45,212,191,0.16)'),
    amber: get(['--v10-amber', '--af-amber'], '#B45309', '#F59E0B'),
    amberSoft: get(['--af-amber-soft'], 'rgba(180,83,9,0.12)', 'rgba(245,158,11,0.16)'),
    crimson: get(['--v10-crimson', '--af-crimson'], '#BE123C', '#FB7185'),
    crimsonSoft: get(['--af-crimson-soft'], 'rgba(190,18,60,0.11)', 'rgba(251,113,133,0.16)'),
    violet: isDark ? '#A78BFA' : '#7C3AED',
    cyan: isDark ? '#38BDF8' : '#0E7490',
    blue: isDark ? '#60A5FA' : '#1D4ED8',
  };
}

export function setupCanvasContext(canvas) {
  const rect = canvas.getBoundingClientRect();
  const width = Math.max(260, Math.round(rect.width || 560));
  const height = Math.max(180, Math.round(rect.height || 300));
  const dpr = Math.min(2.5, (typeof window !== 'undefined' ? window.devicePixelRatio : 1) || 1);
  if (canvas.width !== Math.round(width * dpr) || canvas.height !== Math.round(height * dpr)) {
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
  }
  const ctx = canvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return { ctx, width, height, dpr };
}

export function bindThemeAndResize(containerEl, onRedraw) {
  const cleanups = [];
  const handle = () => onRedraw();

  if (typeof window !== 'undefined') {
    window.addEventListener('quantaforge:themechange', handle);
    cleanups.push(() => window.removeEventListener('quantaforge:themechange', handle));
  }

  if (typeof MutationObserver !== 'undefined' && typeof document !== 'undefined' && document.documentElement) {
    const mo = new MutationObserver(() => onRedraw());
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'class'] });
    cleanups.push(() => mo.disconnect());
  }

  if (typeof ResizeObserver !== 'undefined' && containerEl) {
    const ro = new ResizeObserver(() => onRedraw());
    ro.observe(containerEl);
    cleanups.push(() => ro.disconnect());
  } else if (typeof window !== 'undefined') {
    window.addEventListener('resize', handle);
    cleanups.push(() => window.removeEventListener('resize', handle));
  }

  return () => {
    for (const fn of cleanups) {
      try {
        fn();
      } catch {
        // ignore cleanup errors
      }
    }
  };
}

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function rand() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function gaussianNoise(rand) {
  const u1 = Math.max(1e-7, rand());
  const u2 = rand();
  return Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
}

/**
 * Creates a standardized QuantaForge interactive physics lab card shell.
 */
export function createLabShell(
  containerEl,
  { title, badge, formula = '', hint = '', stageClass = 'af-sb-stage--lab', dragTip = '' }
) {
  ensureSandboxStyles();
  containerEl.innerHTML = `
    <div class="af-sb-card">
      <div class="af-sb-head">
        <strong class="af-sb-head-title">${title}</strong>
        <span class="af-sb-badge">${badge}</span>
      </div>
      <div class="af-sb-stage ${stageClass}">
        <canvas class="af-sb-canvas"></canvas>
        ${dragTip ? `<span class="af-sb-drag-tip">${dragTip}</span>` : ''}
      </div>
      <div class="af-sb-controls"></div>
      <div class="af-sb-cf-bar" data-cf-slot hidden></div>
      <div class="af-sb-footer">
        <div class="af-sb-metrics"></div>
        <div class="af-sb-formula-row">
          <div class="af-sb-formula"></div>
        </div>
        <div class="af-sb-hint"></div>
      </div>
    </div>
  `;

  const card = containerEl.querySelector('.af-sb-card');
  const headEl = containerEl.querySelector('.af-sb-head');
  const stageEl = containerEl.querySelector('.af-sb-stage');
  const canvas = containerEl.querySelector('.af-sb-canvas');
  const controlsEl = containerEl.querySelector('.af-sb-controls');
  const cfBarEl = containerEl.querySelector('.af-sb-cf-bar');
  const metricsEl = containerEl.querySelector('.af-sb-metrics');
  const formulaEl = containerEl.querySelector('.af-sb-formula');
  const hintEl = containerEl.querySelector('.af-sb-hint');
  const dragTipEl = containerEl.querySelector('.af-sb-drag-tip');

  let overlayCanvas = null;
  const ensureOverlayCanvas = () => {
    if (!stageEl || typeof document === 'undefined') return null;
    if (!overlayCanvas || !stageEl.contains(overlayCanvas)) {
      overlayCanvas = stageEl.querySelector('.af-sb-overlay-canvas');
      if (!overlayCanvas) {
        overlayCanvas = document.createElement('canvas');
        overlayCanvas.className = 'af-sb-overlay-canvas';
        stageEl.appendChild(overlayCanvas);
      }
    }
    return overlayCanvas;
  };

  const setFormula = (tex) => {
    if (formulaEl) formulaEl.innerHTML = tex ? renderLatex(tex, false) : '';
  };
  const setHint = (text) => {
    if (hintEl) hintEl.textContent = text || '';
  };

  setFormula(formula);
  setHint(hint);

  return {
    card,
    headEl,
    stageEl,
    canvas,
    controlsEl,
    cfBarEl,
    metricsEl,
    formulaEl,
    hintEl,
    dragTipEl,
    ensureOverlayCanvas,
    setFormula,
    setHint,
  };
}
