// 格物天枢 · QuantaForge — 物理史脉演化图谱与现代科技案例启迪视图
import { ERAS, MILESTONES } from './data/history-data.js';
import { CASE_DOMAINS, CASES } from './data/cases-data.js';
import { TOPICS, PILLARS } from './data/curriculum-data.js';
import { renderLatex, renderInlineMathText } from './math-render.js';
import { mountCaseDemo, getLabMeta } from './sandbox.js';
import { attachSvgPanBar } from './core/svg-pan-bar.js';
import {
  radioPlayer,
  getRadioTrack,
  hasRadioTrack,
  formatApproxMinutes,
  formatCompactMinutes,
  getChannelStats,
} from './core/radio-player.js';

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function renderSymbol(sym) {
  const s = String(sym ?? '').trim();
  if (!s) return '';
  if (s.includes('$')) return renderInlineMathText(s);
  return renderLatex(s, false);
}

function formatLagYears(lag) {
  if (lag === null || lag === undefined || lag === '') return '跨代演化';
  if (typeof lag === 'number') return `技术滞后约 ${lag} 年`;
  const str = String(lag).trim();
  if (/^\d+$/.test(str)) return `技术滞后约 ${str} 年`;
  return str;
}

/* ==========================================================================
   1. 物理史脉视图 (initHistoryView)
   ========================================================================== */

export function initHistoryView(rootEl, nav) {
  const eraMap = new Map(ERAS.map((e) => [e.id, e]));
  const milestoneMap = new Map(MILESTONES.map((m) => [m.id, m]));
  const topicMap = new Map(TOPICS.map((t) => [t.id, t]));
  const caseMap = new Map(CASES.map((c) => [c.id, c]));

  const ui = {
    eraId: 'all',
    selectedId: MILESTONES[0]?.id || '',
    mounted: false,
    hisScrollLeft: 0,
    hisFitMode: false,
    panCleanup: null,
  };

  function cleanupPanBar() {
    if (typeof ui.panCleanup === 'function') {
      try {
        ui.panCleanup();
      } catch (_err) {
        // ignore cleanup errors
      }
    }
    ui.panCleanup = null;
  }

  function getFilteredMilestones() {
    if (ui.eraId === 'all') return MILESTONES;
    return MILESTONES.filter((m) => m.eraId === ui.eraId);
  }

  function compactMilestoneTitle(m) {
    const raw = String(m.title || '')
      .replace(/[《》]/g, '')
      .split(/[：:、，,]/)[0]
      .trim();
    if (raw.length <= 6) return raw;
    return raw.slice(0, 6);
  }

  function compactYearLabel(yearLabel) {
    return String(yearLabel || '')
      .replace(/^公元前\s*/, 'BC ')
      .replace(/^约\s*/, '~')
      .replace(/\s*年$/, '')
      .replace(/(\d{4})[–-](\d{2})(\d{2})/, '$1–$3')
      .trim();
  }

  function estimateTextWidth(str, fontSize) {
    let w = 0;
    for (const ch of String(str || '')) {
      w += ch.charCodeAt(0) > 127 ? fontSize * 1.04 : fontSize * 0.62;
    }
    return w;
  }

  function boxesOverlap(a, b, pad = 4) {
    return !(
      a.x2 + pad <= b.x1 ||
      b.x2 + pad <= a.x1 ||
      a.y2 + pad <= b.y1 ||
      b.y2 + pad <= a.y1
    );
  }

  function buildEvolutionSvg(filtered) {
    const W = 1200;
    const H = 440;
    const filteredIds = new Set(filtered.map((m) => m.id));
    const ordered = [...MILESTONES].sort((a, b) => (a.coords?.x ?? a.year ?? 0) - (b.coords?.x ?? b.year ?? 0));

    // Map raw coordinates (x: 65..940, y: 80..325) proportionally onto 1200x440 editorial canvas
    const rawXs = ordered.map((m, i) => m.coords?.x ?? 65 + i * 50);
    const rawYs = ordered.map((m) => m.coords?.y ?? 200);
    const minX = Math.min(...rawXs, 65);
    const maxX = Math.max(...rawXs, 940);
    const minY = Math.min(...rawYs, 80);
    const maxY = Math.max(...rawYs, 325);
    const spanX = Math.max(1, maxX - minX);
    const spanY = Math.max(1, maxY - minY);

    const pts = ordered.map((m, i) => {
      const rx = m.coords?.x ?? 65 + i * 50;
      const ry = m.coords?.y ?? 200;
      const x = 156 + ((rx - minX) / spanX) * (W - 218); // 156..1138: clean left margin for band captions
      const y = 94 + ((ry - minY) / spanY) * 252; // 94..346: generous top & bottom headroom
      return { m, x, y, i };
    });

    // Smooth cubic spline through mapped coordinates
    let pathD = '';
    if (pts.length > 1) {
      pathD = pts
        .map((pt, i) => {
          if (i === 0) return `M ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`;
          const prev = pts[i - 1];
          const cx1 = prev.x + (pt.x - prev.x) * 0.48;
          const cx2 = prev.x + (pt.x - prev.x) * 0.52;
          return `C ${cx1.toFixed(1)} ${prev.y.toFixed(1)}, ${cx2.toFixed(1)} ${pt.y.toFixed(1)}, ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`;
        })
        .join(' ');
    }

    // Horizontal physics paradigm bands with left-margin labels
    const bandLines = [
      { y: 94, label: '规范场与前沿统一' },
      { y: 178, label: '相对论与量子革命' },
      { y: 262, label: '场论与热统综合' },
      { y: 346, label: '古典力学与实验' },
    ];

    const gridSvg = bandLines
      .map(
        (b) => `
          <line x1="136" y1="${b.y}" x2="${W - 24}" y2="${b.y}" stroke="var(--af-svg-grid)" stroke-width="1" stroke-dasharray="4 6" />
          <text x="16" y="${b.y + 3}" font-size="10" font-weight="600" fill="var(--af-ink-3)">${b.label}</text>
        `
      )
      .join('');

    // Register 2D obstacles: all milestone node circles + left margin band captions + bottom axis caption
    const obstacles = [
      ...bandLines.map((b) => ({ x1: 12, y1: b.y - 10, x2: 132, y2: b.y + 8 })),
      { x1: W - 150, y1: H - 24, x2: W - 12, y2: H - 4 },
      ...pts.map((p) => ({ x1: p.x - 13, y1: p.y - 13, x2: p.x + 13, y2: p.y + 13 })),
    ];

    const placedLabels = [];
    const placements = pts.map((pt, idx) => {
      const titleText = compactMilestoneTitle(pt.m);
      const yearText = compactYearLabel(pt.m.yearLabel);
      const textW = Math.max(estimateTextWidth(titleText, 10.5), estimateTextWidth(yearText, 9)) + 8;
      const boxH = 26;

      const prevY = idx > 0 ? pts[idx - 1].y : pt.y;
      const nextY = idx < pts.length - 1 ? pts[idx + 1].y : pt.y;
      const isPeak = pt.y <= prevY && pt.y <= nextY;
      const isValley = pt.y >= prevY && pt.y >= nextY;
      const preferAbove = isPeak ? true : isValley ? false : idx % 2 === 0;
      const sides = preferAbove ? [-1, 1] : [1, -1];

      const candidates = [];
      const dyLevels = [24, 46, 68, 90, 112];
      const dxShifts = [0, -18, 18, -36, 36];
      for (const dyMag of dyLevels) {
        for (const side of sides) {
          for (const dx of dxShifts) {
            candidates.push({ dx, dy: side * dyMag, side });
          }
        }
      }

      let chosen = null;
      for (const cand of candidates) {
        const cx = pt.x + cand.dx;
        const topY = cand.side < 0 ? pt.y + cand.dy - boxH : pt.y + cand.dy;
        const box = {
          x1: cx - textW / 2,
          y1: topY,
          x2: cx + textW / 2,
          y2: topY + boxH,
        };
        if (box.x1 < 134 || box.x2 > W - 16 || box.y1 < 10 || box.y2 > H - 28) continue;
        const collidesObstacle = obstacles.some((ob) => boxesOverlap(box, ob, 3));
        if (collidesObstacle) continue;
        const collidesLabel = placedLabels.some((lb) => boxesOverlap(box, lb, 4));
        if (collidesLabel) continue;
        chosen = { cx, topY, box, side: cand.side, dy: cand.dy, dx: cand.dx, titleText, yearText };
        break;
      }

      if (!chosen) {
        const side = sides[0];
        const topY = side < 0 ? Math.max(12, pt.y - 24 - boxH) : Math.min(H - 28 - boxH, pt.y + 24);
        const cx = Math.max(134 + textW / 2, Math.min(W - 16 - textW / 2, pt.x));
        chosen = {
          cx,
          topY,
          box: { x1: cx - textW / 2, y1: topY, x2: cx + textW / 2, y2: topY + boxH },
          side,
          dy: side * 24,
          dx: cx - pt.x,
          titleText,
          yearText,
        };
      }

      placedLabels.push(chosen.box);
      return chosen;
    });

    const nodesSvg = pts
      .map((pt, idx) => {
        const { m, x, y } = pt;
        const pl = placements[idx];
        const era = eraMap.get(m.eraId);
        const color = era?.color || '#0E7490';
        const isSel = m.id === ui.selectedId;
        const inFilter = filteredIds.has(m.id);
        const dimmed = !inFilter && !isSel;

        const titleY = pl.topY + 11;
        const yearY = pl.topY + 23;
        const needLeader = Math.abs(pl.dy) > 30 || Math.abs(pl.dx) > 6;
        const leaderEndY = pl.side < 0 ? pl.box.y2 + 1 : pl.box.y1 - 1;
        const leaderStartY = pl.side < 0 ? y - (isSel ? 11 : 8) : y + (isSel ? 11 : 8);

        return `
          <g class="af-starmap-node ${dimmed ? 'dimmed' : ''}" data-select-milestone="${escapeHtml(m.id)}" role="button" tabindex="0" aria-label="${escapeHtml(m.yearLabel)} ${escapeHtml(m.title)}">
            ${
              needLeader
                ? `<line x1="${x.toFixed(1)}" y1="${leaderStartY.toFixed(1)}" x2="${pl.cx.toFixed(1)}" y2="${leaderEndY.toFixed(1)}" stroke="${isSel ? 'var(--af-accent)' : 'var(--af-border-strong)'}" stroke-width="${isSel ? 1.4 : 1}" stroke-dasharray="2.5 2.5" />`
                : ''
            }
            ${
              isSel
                ? `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="16" fill="var(--af-accent-soft)" stroke="var(--af-accent)" stroke-width="1.5" stroke-dasharray="3 3" />`
                : ''
            }
            <circle class="node-core" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${isSel ? 9 : 6.8}" fill="${isSel ? 'var(--af-accent)' : 'var(--af-svg-node-bg)'}" stroke="${isSel ? 'var(--af-accent)' : color}" stroke-width="${isSel ? 3 : 2.3}" />
            <text x="${pl.cx.toFixed(1)}" y="${titleY.toFixed(1)}" text-anchor="middle" font-size="10.5" font-weight="${isSel ? '760' : '620'}" fill="var(--af-ink)" stroke="var(--af-formula-bg)" stroke-width="3.5" paint-order="stroke">${escapeHtml(pl.titleText)}</text>
            <text x="${pl.cx.toFixed(1)}" y="${yearY.toFixed(1)}" text-anchor="middle" font-family="var(--af-font-mono)" font-size="8.8" font-weight="600" fill="var(--af-ink-3)" stroke="var(--af-formula-bg)" stroke-width="3" paint-order="stroke">${escapeHtml(pl.yearText)}</text>
          </g>
        `;
      })
      .join('');

    return `
      <div class="af-his-chart-wrap">
        <div class="af-starmap-head">
          <div style="font-size:13px;font-weight:700;color:var(--af-ink);">
            四百年物理学范式跃迁轨迹 <span style="font-weight:500;color:var(--af-ink-3);">· 横轴：历史年代演进 · 纵轴：理论统一与深层尺度</span>
          </div>
          <div class="af-starmap-legend">
            ${ERAS.map(
              (e) =>
                `<span class="af-legend-item"><span class="af-dot" style="background:${escapeHtml(e.color || '#0E7490')};"></span>${escapeHtml(e.name)}</span>`
            ).join('')}
          </div>
        </div>
        <div class="af-pan-shell">
          <div class="af-his-scroll">
            <svg class="af-his-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="物理史范式演化轨迹图">
              <defs>
                <linearGradient id="af-his-curve-grad" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stop-color="var(--af-amber)" stop-opacity="0.7" />
                  <stop offset="50%" stop-color="var(--af-accent)" stop-opacity="0.85" />
                  <stop offset="100%" stop-color="var(--af-emerald)" stop-opacity="0.85" />
                </linearGradient>
              </defs>
              ${gridSvg}
              <line x1="136" y1="${H - 24}" x2="${W - 24}" y2="${H - 24}" stroke="var(--af-border-strong)" stroke-width="1.2" />
              <text x="${W - 24}" y="${H - 9}" text-anchor="end" font-family="var(--af-font-mono)" font-size="10" fill="var(--af-ink-3)">历史年代演进 →</text>
              ${pathD ? `<path d="${pathD}" fill="none" stroke="url(#af-his-curve-grad)" stroke-width="2.4" stroke-linecap="round" />` : ''}
              <g>${nodesSvg}</g>
            </svg>
          </div>
        </div>
      </div>
    `;
  }

  function renderHistoryRadioBannerHtml(rState) {
    const stats = getChannelStats('history', rState?.completedIds);
    const totalCount = stats.count || MILESTONES.length;
    const isPlayingHistory =
      Boolean(rState?.isPlaying) && rState?.activeTrack?.channel === 'history';
    const metaLabel =
      stats.count > 0
        ? `已听 ${stats.listenedCount} / ${totalCount} 讲 · 共约 ${stats.totalApproxMin} 分钟`
        : `${totalCount} 座里程碑口语播客`;

    return `
      <section class="qf-his-radio-banner" aria-label="物理学史随身听频道入口">
        <div class="qf-his-radio-left">
          <span class="qf-his-radio-icon" aria-hidden="true">
            <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M3 18v-6a9 9 0 0 1 18 0v6"></path>
              <path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3zM3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z"></path>
            </svg>
          </span>
          <div style="min-width:0;">
            <h2 class="qf-his-radio-title">
              <span>🎧 物理学史随身听 · ${totalCount} 讲连播</span>
              <span class="af-badge af-badge-mono tabular-nums">${escapeHtml(metaLabel)}</span>
            </h2>
            <p class="qf-his-radio-sub">
              ${
                isPlayingHistory && rState?.activeTrack
                  ? `正在收听：${escapeHtml(rState.activeTrack.title)} · 切换页面绝不中断`
                  : '零公式口语讲史 · 闭眼回溯四百年物理范式跃迁，支持锁屏与蓝牙耳机线控'
              }
            </p>
          </div>
        </div>
        <div class="qf-his-radio-actions">
          <button type="button" class="af-btn af-btn-primary af-btn-sm" data-history-radio-play-all>
            ${isPlayingHistory ? '⏸ 暂停史脉连播' : `▶ 连续播放 ${totalCount} 讲`}
          </button>
          <button type="button" class="af-btn af-btn-secondary af-btn-sm" data-history-radio-open>
            打开节目单
          </button>
        </div>
      </section>
    `;
  }

  function renderMilestoneListenBtnHtml(milestoneId, rState) {
    const track = getRadioTrack(milestoneId);
    if (!track) return '';
    const isCurrent = rState?.activeTrackId === track.id;
    const isPlaying = isCurrent && Boolean(rState?.isPlaying);
    const isListened = Boolean(rState?.completedIds?.has(track.id));
    const cls = `qf-listen-btn${isPlaying ? ' is-playing' : ''}${isCurrent ? ' is-current' : ''}${isListened ? ' is-listened' : ''}`;
    const label = isPlaying
      ? `<span class="qf-eq" aria-hidden="true"><i></i><i></i><i></i></span><span>⏸ 正在收听</span>`
      : isCurrent
        ? `<span>▶ 继续收听（${escapeHtml(formatApproxMinutes(track.durationSec))}）</span>`
        : `<span>🎧 ${isListened ? '重听解读' : '听解读'}（${escapeHtml(formatApproxMinutes(track.durationSec))}）</span>`;
    return `<button type="button" class="${cls}" data-history-listen="${escapeHtml(track.id)}">${label}</button>`;
  }

  function renderMiniListenChipHtml(milestoneId, rState) {
    const track = getRadioTrack(milestoneId);
    if (!track) return '';
    const isCurrent = rState?.activeTrackId === track.id;
    const isPlaying = isCurrent && Boolean(rState?.isPlaying);
    const isListened = Boolean(rState?.completedIds?.has(track.id));
    const cls = `qf-mini-listen-btn${isPlaying ? ' is-playing' : ''}${isListened ? ' is-listened' : ''}`;
    const text = isPlaying
      ? '⏸ 收听中'
      : isListened
        ? `✓ ${formatCompactMinutes(track.durationSec)}`
        : `🎧 ${formatCompactMinutes(track.durationSec)}`;
    return `<button type="button" class="${cls}" data-history-listen-mini="${escapeHtml(track.id)}" title="收听本里程碑语音解读">${escapeHtml(text)}</button>`;
  }

  function syncHistoryRadioUi() {
    if (!ui.mounted) return;
    const rState = radioPlayer.getState();
    const bannerHost = rootEl.querySelector('#af-his-radio-banner-host');
    if (bannerHost) {
      bannerHost.innerHTML = renderHistoryRadioBannerHtml(rState);
    }

    rootEl.querySelectorAll('[data-history-listen]').forEach((btn) => {
      const id = btn.dataset.historyListen;
      const track = getRadioTrack(id);
      if (!track) return;
      const isCurrent = rState.activeTrackId === track.id;
      const isPlaying = isCurrent && Boolean(rState.isPlaying);
      const isListened = rState.completedIds.has(track.id);
      btn.classList.toggle('is-playing', isPlaying);
      btn.classList.toggle('is-current', isCurrent);
      btn.classList.toggle('is-listened', isListened);
      btn.innerHTML = isPlaying
        ? `<span class="qf-eq" aria-hidden="true"><i></i><i></i><i></i></span><span>⏸ 正在收听</span>`
        : isCurrent
          ? `<span>▶ 继续收听（${escapeHtml(formatApproxMinutes(track.durationSec))}）</span>`
          : `<span>🎧 ${isListened ? '重听解读' : '听解读'}（${escapeHtml(formatApproxMinutes(track.durationSec))}）</span>`;
    });

    rootEl.querySelectorAll('[data-history-listen-mini]').forEach((btn) => {
      const id = btn.dataset.historyListenMini;
      const track = getRadioTrack(id);
      if (!track) return;
      const isCurrent = rState.activeTrackId === track.id;
      const isPlaying = isCurrent && Boolean(rState.isPlaying);
      const isListened = rState.completedIds.has(track.id);
      btn.classList.toggle('is-playing', isPlaying);
      btn.classList.toggle('is-listened', isListened);
      btn.textContent = isPlaying
        ? '⏸ 收听中'
        : isListened
          ? `✓ ${formatCompactMinutes(track.durationSec)}`
          : `🎧 ${formatCompactMinutes(track.durationSec)}`;
    });
  }

  function buildArchiveHtml(m) {
    if (!m) {
      return `<div class="af-empty">点击上方轨迹节点或纪元卡片，展开物理史实与技术滞后引爆档案。</div>`;
    }

    const rState = radioPlayer.getState();
    const era = eraMap.get(m.eraId);
    const topicChips = (m.topicIds || [])
      .map((id) => topicMap.get(id))
      .filter(Boolean)
      .map(
        (t) =>
          `<button type="button" class="af-chip" data-open-topic="${escapeHtml(t.id)}">✦ ${escapeHtml(t.code)} ${escapeHtml(t.title)}</button>`
      )
      .join('');

    const caseChips = (m.caseIds || [])
      .map((id) => caseMap.get(id))
      .filter(Boolean)
      .map(
        (c) =>
          `<button type="button" class="af-chip" data-open-case="${escapeHtml(c.id)}">💡 ${escapeHtml(c.title)}</button>`
      )
      .join('');

    const idx = MILESTONES.findIndex((item) => item.id === m.id);
    const prevM = idx > 0 ? MILESTONES[idx - 1] : null;
    const nextM = idx >= 0 && idx < MILESTONES.length - 1 ? MILESTONES[idx + 1] : null;

    return `
      <section class="af-workbench" id="af-history-archive" aria-label="物理史实与技术滞后引爆档案">
        <div class="af-wb-header">
          <div style="min-width:0;flex:1 1 360px;">
            <div style="display:flex;align-items:center;flex-wrap:wrap;gap:7px;">
              <span class="af-badge">
                <span class="af-dot" style="background:${escapeHtml(era?.color || '#0E7490')};"></span>
                <span>${escapeHtml(era?.name || m.eraId)} · ${escapeHtml(era?.span || '')}</span>
              </span>
              <span class="af-badge af-badge-mono af-badge-accent">${escapeHtml(m.yearLabel)}</span>
              <span class="af-badge">关键物理学家：${escapeHtml(Array.isArray(m.figures) ? m.figures.join('、') : m.figures)}</span>
            </div>
            <h2 class="af-wb-title">${escapeHtml(m.title)}</h2>
            <p class="af-wb-subtitle">${escapeHtml(era?.themeSummary || '')}</p>
          </div>
          ${
            hasRadioTrack(m.id)
              ? `<div style="display:flex;align-items:center;gap:8px;flex-shrink:0;">${renderMilestoneListenBtnHtml(m.id, rState)}</div>`
              : ''
          }
        </div>

        <div class="af-formula-box" aria-label="里程碑核心物理方程">
          ${renderLatex(m.formulaLatex, true)}
        </div>

        <div class="af-his-flow">
          <article class="af-his-stage">
            <span class="af-his-stage-tag">STAGE 01 · ANOMALY &amp; CRISIS</span>
            <h4>当年实验反常 / 理论危机</h4>
            <p>${renderInlineMathText(m.bottleneck)}</p>
          </article>
          <article class="af-his-stage">
            <span class="af-his-stage-tag">STAGE 02 · PHYSICAL BREAKTHROUGH</span>
            <h4>物理破局</h4>
            <p>${renderInlineMathText(m.breakthrough)}</p>
          </article>
          <article class="af-his-stage">
            <span class="af-his-stage-tag">STAGE 03 · NEW FRAMEWORK</span>
            <h4>催生理论框架</h4>
            <p>${renderInlineMathText(m.newDiscipline)}</p>
          </article>
        </div>

        <div class="af-lag-banner">
          <div style="flex:1 1 320px;min-width:0;">
            <div style="font-size:12px;font-weight:720;color:var(--af-amber);letter-spacing:0.04em;text-transform:uppercase;margin-bottom:4px;">
              技术滞后引爆 · DELAYED TECHNOLOGICAL IMPACT
            </div>
            <div style="font-size:14px;line-height:1.65;color:var(--af-ink);">
              ${renderInlineMathText(m.modernImpact)}
            </div>
          </div>
          <div style="text-align:right;flex-shrink:0;">
            <div class="af-lag-years">${escapeHtml(formatLagYears(m.lagYears))}</div>
            <div style="font-size:11.5px;color:var(--af-ink-2);">基础物理发现到工程引爆跨度</div>
          </div>
        </div>

        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:14px;">
          <div class="af-card" style="display:flex;flex-direction:column;gap:8px;">
            <div class="af-wb-label">关联物理知识专题</div>
            <div class="af-chip-list">${topicChips || '<span style="font-size:12.5px;color:var(--af-ink-3);">暂无直接映射专题</span>'}</div>
          </div>
          <div class="af-card" style="display:flex;flex-direction:column;gap:8px;">
            <div class="af-wb-label">关联现代科技案例</div>
            <div class="af-chip-list">${caseChips || '<span style="font-size:12.5px;color:var(--af-ink-3);">暂无直接映射案例</span>'}</div>
          </div>
        </div>

        <div class="af-wb-cta-bar">
          <div class="af-wb-cta-group">
            <button type="button" class="af-btn af-btn-primary" data-history-research="${escapeHtml(m.id)}">
              🔬 开启 AI 物理思想实验 →
            </button>
          </div>
          <div class="af-wb-cta-group">
            ${
              prevM
                ? `<button type="button" class="af-btn af-btn-ghost af-btn-sm" data-select-milestone="${escapeHtml(prevM.id)}">← ${escapeHtml(prevM.yearLabel)}</button>`
                : ''
            }
            ${
              nextM
                ? `<button type="button" class="af-btn af-btn-ghost af-btn-sm" data-select-milestone="${escapeHtml(nextM.id)}">${escapeHtml(nextM.yearLabel)} →</button>`
                : ''
            }
          </div>
        </div>
      </section>
    `;
  }

  function ensureShell() {
    if (ui.mounted) return;
    ui.mounted = true;

    rootEl.innerHTML = `
      <div class="af-page">
        <div class="af-page-head">
          <div>
            <h1 class="af-page-title">物理史脉与技术滞后引爆图谱</h1>
            <p class="af-page-sub">回溯 ${ERAS.length} 大物理纪元、${MILESTONES.length} 座思想丰碑：看见实验反常与第一性原理破局如何在数十年后引爆现代科技文明。</p>
          </div>
        </div>

        <div id="af-his-radio-banner-host"></div>

        <div class="af-pills" id="af-his-era-pills" aria-label="按六大物理纪元筛选"></div>
        <div id="af-his-svg-host"></div>
        <div id="af-his-archive-host"></div>
        <div>
          <div class="af-wb-label" style="margin-bottom:10px;">物理纪元里程碑速览</div>
          <div class="af-his-strip" id="af-his-strip-host"></div>
        </div>
      </div>
    `;

    rootEl.addEventListener('click', (e) => {
      const playAllBtn = e.target.closest('[data-history-radio-play-all]');
      if (playAllBtn) {
        radioPlayer.playChannel('history');
        return;
      }

      const openRadioBtn = e.target.closest('[data-history-radio-open]');
      if (openRadioBtn) {
        radioPlayer.openRadioDrawer('history');
        return;
      }

      const listenBtn = e.target.closest('[data-history-listen]');
      if (listenBtn) {
        radioPlayer.toggleTrack(listenBtn.dataset.historyListen, { channel: 'history' });
        return;
      }

      const miniListenBtn = e.target.closest('[data-history-listen-mini]');
      if (miniListenBtn) {
        e.stopPropagation();
        radioPlayer.toggleTrack(miniListenBtn.dataset.historyListenMini, { channel: 'history' });
        return;
      }

      const eraBtn = e.target.closest('[data-era-filter]');
      if (eraBtn) {
        ui.eraId = eraBtn.dataset.eraFilter;
        const list = getFilteredMilestones();
        if (list.length && !list.some((m) => m.id === ui.selectedId)) {
          ui.selectedId = list[0].id;
        }
        update();
        return;
      }

      const topicBtn = e.target.closest('[data-open-topic]');
      if (topicBtn) {
        nav?.openTopic?.(topicBtn.dataset.openTopic);
        return;
      }

      const caseBtn = e.target.closest('[data-open-case]');
      if (caseBtn) {
        nav?.openCase?.(caseBtn.dataset.openCase);
        return;
      }

      const resBtn = e.target.closest('[data-history-research]');
      if (resBtn) {
        const m = milestoneMap.get(resBtn.dataset.historyResearch);
        if (m) {
          const figures = Array.isArray(m.figures) ? m.figures.join('、') : m.figures;
          const openRes = nav?.openResearchWithContext || nav?.openInResearch;
          openRes?.({
            sourceType: 'history',
            sourceId: m.id,
            topicId: m.topicIds?.[0] || '',
            suggestedMode: 'intuition',
            mode: 'intuition',
            title: `${m.yearLabel} · ${m.title}`,
            subtitle: `物理史思想实验 · ${figures}`,
            formulaLatex: m.formulaLatex,
            summary: `${m.bottleneck || ''} → ${m.breakthrough || ''}`,
            prompt:
              m.researchPrompt ||
              `请还原 ${m.yearLabel}「${m.title}」的原始实验反常与物理破局思路，并剖析其如何跨越 ${m.lagYears} 年引爆现代科技。`,
            quickPrompts: [
              `如果置身 ${m.yearLabel}，面对当时的实验反常如何通过思想实验重新发现「${m.title}」？`,
              `为什么「${m.title}」从理论诞生到现代工程引爆经历了如此长的技术滞后期？`,
              `这段物理范式革命对当代前沿物理选题与实验设计有何方法论启示？`,
            ],
          });
        }
        return;
      }

      const msTarget = e.target.closest('[data-select-milestone]');
      if (msTarget) {
        const mid = msTarget.dataset.selectMilestone;
        if (milestoneMap.has(mid)) {
          ui.selectedId = mid;
          update();
          const arch = rootEl.querySelector('#af-history-archive');
          if (arch && !e.target.closest('#af-history-archive')) {
            arch.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
          }
        }
      }
    });

    rootEl.addEventListener('keydown', (e) => {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      const msTarget = e.target.closest('[data-select-milestone]');
      if (msTarget && msTarget.tagName !== 'BUTTON') {
        e.preventDefault();
        const mid = msTarget.dataset.selectMilestone;
        if (milestoneMap.has(mid)) {
          ui.selectedId = mid;
          update();
        }
      }
    });

    radioPlayer.subscribe((_rState, reason) => {
      if (reason === 'time') return;
      syncHistoryRadioUi();
    });
  }

  function update() {
    const filtered = getFilteredMilestones();
    if (!milestoneMap.has(ui.selectedId)) {
      ui.selectedId = filtered[0]?.id || MILESTONES[0]?.id || '';
    }
    const rState = radioPlayer.getState();

    const bannerHost = rootEl.querySelector('#af-his-radio-banner-host');
    if (bannerHost) bannerHost.innerHTML = renderHistoryRadioBannerHtml(rState);

    const eraHost = rootEl.querySelector('#af-his-era-pills');
    if (eraHost) {
      eraHost.innerHTML = [
        `<button type="button" class="af-pill ${ui.eraId === 'all' ? 'active' : ''}" data-era-filter="all">全部纪元 (${MILESTONES.length})</button>`,
        ...ERAS.map((e) => {
          const count = MILESTONES.filter((m) => m.eraId === e.id).length;
          return `
            <button type="button" class="af-pill ${ui.eraId === e.id ? 'active' : ''}" data-era-filter="${escapeHtml(e.id)}">
              <span class="af-dot" style="background:${escapeHtml(e.color || '#0E7490')};"></span>
              <span>${escapeHtml(e.name)} (${count})</span>
            </button>
          `;
        }),
      ].join('');
    }

    const svgHost = rootEl.querySelector('#af-his-svg-host');
    if (svgHost) {
      const prevScroll = svgHost.querySelector('.af-his-scroll');
      if (prevScroll && !ui.hisFitMode) {
        ui.hisScrollLeft = prevScroll.scrollLeft;
      }
      cleanupPanBar();
      svgHost.innerHTML = buildEvolutionSvg(filtered);
      const scrollEl = svgHost.querySelector('.af-his-scroll');
      if (scrollEl) {
        ui.panCleanup = attachSvgPanBar(scrollEl, {
          initialScrollLeft: ui.hisScrollLeft,
          initialFit: ui.hisFitMode,
          sliderAriaLabel: '横向拖动浏览物理史脉轨迹图',
          onStateChange: ({ scrollLeft, isFit }) => {
            ui.hisScrollLeft = scrollLeft;
            ui.hisFitMode = isFit;
          },
        });
      }
    }

    const archiveHost = rootEl.querySelector('#af-his-archive-host');
    if (archiveHost) archiveHost.innerHTML = buildArchiveHtml(milestoneMap.get(ui.selectedId));

    const stripHost = rootEl.querySelector('#af-his-strip-host');
    if (stripHost) {
      stripHost.innerHTML = filtered
        .map((m) => {
          const era = eraMap.get(m.eraId);
          const isSel = m.id === ui.selectedId;
          return `
            <article class="af-his-mini-card ${isSel ? 'selected' : ''}" data-select-milestone="${escapeHtml(m.id)}" tabindex="0">
              <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;margin-bottom:5px;">
                <span class="af-badge af-badge-mono" style="font-size:11px;">${escapeHtml(m.yearLabel)}</span>
                <span class="af-dot" style="background:${escapeHtml(era?.color || '#0E7490')};"></span>
              </div>
              <div style="font-size:13.5px;font-weight:720;color:var(--af-ink);line-height:1.35;">${escapeHtml(m.title)}</div>
              <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;margin-top:6px;">
                <span style="font-size:11.5px;color:var(--af-ink-3);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0;">${escapeHtml(Array.isArray(m.figures) ? m.figures.join(' / ') : m.figures)}</span>
                ${renderMiniListenChipHtml(m.id, rState)}
              </div>
            </article>
          `;
        })
        .join('');
    }
  }

  function selectMilestone(milestoneId) {
    ensureShell();
    if (milestoneMap.has(milestoneId)) {
      ui.eraId = 'all';
      ui.selectedId = milestoneId;
    }
    update();
    const arch = rootEl.querySelector('#af-history-archive');
    if (arch) arch.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  function render(params) {
    ensureShell();
    if (params?.eraId) ui.eraId = params.eraId;
    if (params?.milestoneId && milestoneMap.has(params.milestoneId)) {
      ui.selectedId = params.milestoneId;
    }
    update();
  }

  return { render, selectMilestone, cleanup: cleanupPanBar };
}

/* ==========================================================================
   2. 现代科技案例与科研启迪视图 (initCasesView)
   ========================================================================== */

export function initCasesView(rootEl, nav) {
  const domainMap = new Map(CASE_DOMAINS.map((d) => [d.id, d]));
  const caseMap = new Map(CASES.map((c) => [c.id, c]));
  const topicMap = new Map(TOPICS.map((t) => [t.id, t]));
  const pillarMap = new Map(PILLARS.map((p) => [p.id, p]));
  const milestoneMap = new Map(MILESTONES.map((m) => [m.id, m]));

  const interactiveCaseCount = CASES.filter((c) => Boolean(c.demoType)).length;

  const ui = {
    subtab: 'cases', // 'cases' | 'workshop'
    workshopId: '',
    domainId: 'all',
    onlyInteractive: false,
    selectedId: CASES[0]?.id || '',
    mounted: false,
    demoCleanup: null,
    workshopCleanup: null,
    workshopLoadToken: 0,
  };

  function cleanupDemo() {
    if (typeof ui.demoCleanup === 'function') {
      try {
        ui.demoCleanup();
      } catch (_err) {
        // ignore cleanup errors
      }
    }
    ui.demoCleanup = null;
  }

  function cleanupWorkshop() {
    ui.workshopLoadToken += 1;
    if (typeof ui.workshopCleanup === 'function') {
      try {
        ui.workshopCleanup();
      } catch (_err) {
        // ignore cleanup errors
      }
    }
    ui.workshopCleanup = null;
  }

  function cleanupAll() {
    cleanupDemo();
    cleanupWorkshop();
  }

  function syncCasesHash(subtab, workshopId) {
    if (typeof location === 'undefined' || !location.hash.startsWith('#cases')) return;
    const nextHash =
      subtab === 'workshop'
        ? workshopId
          ? `#cases/workshop/${encodeURIComponent(workshopId)}`
          : '#cases/workshop'
        : '#cases';
    if (location.hash !== nextHash) {
      try {
        history.replaceState(null, '', nextHash);
      } catch {
        // ignore history error
      }
    }
  }

  function getFilteredCases() {
    return CASES.filter((c) => {
      if (ui.domainId !== 'all' && c.domainId !== ui.domainId) return false;
      if (ui.onlyInteractive && !c.demoType) return false;
      return true;
    });
  }

  function buildCaseDetailHtml(item) {
    if (!item) {
      return `<div class="af-empty">请选择任意现代科技案例卡片，查看「科研启发四步拆解卡」与实时物理仿真实验。</div>`;
    }

    const domain = domainMap.get(item.domainId);
    const topicChips = (item.topicIds || [])
      .map((id) => topicMap.get(id))
      .filter(Boolean)
      .map((t) => {
        const p = pillarMap.get(t.pillarId);
        return `
          <button type="button" class="af-chip" data-open-topic="${escapeHtml(t.id)}">
            <span class="af-dot" style="background:${escapeHtml(p?.color || '#0E7490')};"></span>
            <span>${escapeHtml(t.code)} ${escapeHtml(t.title)}</span>
          </button>
        `;
      })
      .join('');

    const milestoneChips = (item.milestoneIds || [])
      .map((id) => milestoneMap.get(id))
      .filter(Boolean)
      .map(
        (m) =>
          `<button type="button" class="af-chip" data-open-milestone="${escapeHtml(m.id)}">⏳ ${escapeHtml(m.yearLabel)} · ${escapeHtml(m.title)}</button>`
      )
      .join('');

    const varsHtml = (item.variables || [])
      .map(
        (v) => `
          <span class="af-var-pill">
            <strong>${renderSymbol(v.symbol)}</strong>
            <span style="color:var(--af-ink-2);">${escapeHtml(v.meaning)}</span>
          </span>
        `
      )
      .join('');

    const transferListHtml = (item.transferExamples || [])
      .map((ex) => `<li>${renderInlineMathText(ex)}</li>`)
      .join('');

    const idx = CASES.findIndex((c) => c.id === item.id);
    const prevC = idx > 0 ? CASES[idx - 1] : null;
    const nextC = idx >= 0 && idx < CASES.length - 1 ? CASES[idx + 1] : null;

    return `
      <section class="af-workbench" id="af-case-workbench" aria-label="物理案例深度拆解工作台">
        <div class="af-wb-header">
          <div style="min-width:0;flex:1 1 380px;">
            <div style="display:flex;align-items:center;flex-wrap:wrap;gap:7px;">
              <span class="af-badge af-badge-accent">${escapeHtml(domain?.name || item.domainId)}</span>
              <span class="af-case-metric">⚡ ${escapeHtml(item.impactMetric)}</span>
              ${item.demoType ? `<span class="af-badge af-badge-amber">🧪 实时交互物理仿真</span>` : ''}
            </div>
            <h2 class="af-wb-title">${escapeHtml(item.title)}</h2>
            <p class="af-wb-subtitle">${escapeHtml(item.subtitle)} · 物理内核：<strong>${escapeHtml(item.mathCore)}</strong></p>
          </div>
        </div>

        <div class="af-formula-box" aria-label="案例核心物理方程">
          ${renderLatex(item.formulaLatex, true)}
        </div>

        <div>
          <div class="af-wb-label" style="margin-bottom:10px;">科研启发四步拆解卡 · FOUR-STEP PHYSICS TRANSFER</div>
          <div class="af-steps-4">
            <article class="af-step-card">
              <span class="af-step-num">STEP 01 · PAIN POINT</span>
              <h4>现实痛点与工程瓶颈</h4>
              <p>${renderInlineMathText(item.painPoint)}</p>
            </article>

            <article class="af-step-card">
              <span class="af-step-num">STEP 02 · PHYSICAL ABSTRACTION</span>
              <h4>物理抽象与变量表</h4>
              <p>${renderInlineMathText(item.mathAbstraction)}</p>
              ${varsHtml ? `<div class="af-var-grid">${varsHtml}</div>` : ''}
            </article>

            <article class="af-step-card">
              <span class="af-step-num">STEP 03 · BREAKTHROUGH LEVER</span>
              <h4>破局杠杆</h4>
              <p>${renderInlineMathText(item.breakthroughLever)}</p>
            </article>

            <article class="af-step-card is-transfer">
              <span class="af-step-num">STEP 04 · RESEARCH TRANSFER</span>
              <h4>科研迁移心法与跨界示例</h4>
              <p style="color:var(--af-ink);font-weight:560;">${renderInlineMathText(item.researchTransferKey)}</p>
              ${transferListHtml ? `<ul class="af-transfer-list">${transferListHtml}</ul>` : ''}
            </article>
          </div>
        </div>

        ${
          item.demoType
            ? `
              <div class="af-case-demo-wrap">
                <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;margin-bottom:12px;">
                  <div style="font-size:13.5px;font-weight:730;color:var(--af-ink);">
                    🧪 ${escapeHtml(getLabMeta(item.demoType)?.title || '实时可交互物理仿真实验')}
                  </div>
                  <span class="af-badge af-badge-mono">LIVE PHYSICS CANVAS</span>
                </div>
                <div id="af-case-demo-mount"></div>
              </div>
            `
            : ''
        }

        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:14px;">
          <div class="af-card" style="display:flex;flex-direction:column;gap:8px;">
            <div class="af-wb-label">底层物理专题</div>
            <div class="af-chip-list">${topicChips || '<span style="font-size:12.5px;color:var(--af-ink-3);">—</span>'}</div>
          </div>
          <div class="af-card" style="display:flex;flex-direction:column;gap:8px;">
            <div class="af-wb-label">物理史思想源流</div>
            <div class="af-chip-list">${milestoneChips || '<span style="font-size:12.5px;color:var(--af-ink-3);">—</span>'}</div>
          </div>
        </div>

        <div class="af-wb-cta-bar">
          <div class="af-wb-cta-group">
            <button type="button" class="af-btn af-btn-primary" data-case-research="${escapeHtml(item.id)}">
              🔬 让 AI 迁移此物理建模到我的课题 →
            </button>
          </div>
          <div class="af-wb-cta-group">
            ${
              prevC
                ? `<button type="button" class="af-btn af-btn-ghost af-btn-sm" data-select-case="${escapeHtml(prevC.id)}">← 上一案例</button>`
                : ''
            }
            ${
              nextC
                ? `<button type="button" class="af-btn af-btn-ghost af-btn-sm" data-select-case="${escapeHtml(nextC.id)}">下一案例 →</button>`
                : ''
            }
          </div>
        </div>
      </section>
    `;
  }

  function ensureShell() {
    if (ui.mounted) return;
    ui.mounted = true;

    rootEl.innerHTML = `
      <div class="af-page">
        <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px;">
          <div class="af-seg-tabs" role="tablist" aria-label="案例启迪与工程实战工坊切换">
            <button type="button" class="af-seg-tab active" data-cases-subtab="cases" role="tab" aria-selected="true">
              💡 科技案例启迪 (${CASES.length})
            </button>
            <button type="button" class="af-seg-tab" data-cases-subtab="workshop" role="tab" aria-selected="false">
              🛠 工程实战工坊 (6)
              <span class="af-badge af-badge-accent" style="font-size:10px;padding:1px 6px;line-height:1.3;">NEW · 第一性原理多物理场</span>
            </button>
          </div>
        </div>

        <div id="af-cases-panel" style="display:flex;flex-direction:column;gap:20px;min-width:0;">
          <div class="af-page-head">
            <div>
              <h1 class="af-page-title">现代科技案例与物理科研启迪</h1>
              <p class="af-page-sub">拆解 ${CASES.length} 项驱动当代科技革命的物理工程突破，提炼可复用的「四步科研迁移心法」并实现 ${interactiveCaseCount}/${CASES.length} 全量实时交互物理仿真。</p>
            </div>
            <button type="button" id="af-case-demo-only" class="af-pill">🧪 含实时物理仿真 (${interactiveCaseCount})</button>
          </div>

          <div class="af-pills" id="af-case-domain-pills" aria-label="按四大科技领域筛选"></div>
          <div id="af-case-detail-host"></div>
          <div>
            <div class="af-wb-label" style="margin-bottom:10px;">${CASES.length} 大现代科技物理案例矩阵 · 点击展开四步拆解卡与实时仿真</div>
            <div class="af-case-grid" id="af-case-grid-host"></div>
          </div>
        </div>

        <div id="af-workshop-host" hidden style="min-width:0;"></div>
      </div>
    `;

    rootEl.addEventListener('click', (e) => {
      const subtabBtn = e.target.closest('[data-cases-subtab]');
      if (subtabBtn) {
        const nextSub = subtabBtn.dataset.casesSubtab === 'workshop' ? 'workshop' : 'cases';
        if (nextSub === ui.subtab) return;
        ui.subtab = nextSub;
        syncCasesHash(ui.subtab, ui.workshopId);
        update();
        return;
      }

      const retryWsBtn = e.target.closest('[data-workshop-retry]');
      if (retryWsBtn) {
        ui.subtab = 'workshop';
        update({ forceWorkshopRemount: true });
        return;
      }

      const demoToggle = e.target.closest('#af-case-demo-only');
      if (demoToggle) {
        ui.onlyInteractive = !ui.onlyInteractive;
        const list = getFilteredCases();
        if (list.length && !list.some((c) => c.id === ui.selectedId)) {
          ui.selectedId = list[0].id;
        }
        update();
        return;
      }

      const domBtn = e.target.closest('[data-domain-filter]');
      if (domBtn) {
        ui.domainId = domBtn.dataset.domainFilter;
        const list = getFilteredCases();
        if (list.length && !list.some((c) => c.id === ui.selectedId)) {
          ui.selectedId = list[0].id;
        }
        update();
        return;
      }

      const topicBtn = e.target.closest('[data-open-topic]');
      if (topicBtn) {
        nav?.openTopic?.(topicBtn.dataset.openTopic);
        return;
      }

      const msBtn = e.target.closest('[data-open-milestone]');
      if (msBtn) {
        nav?.openMilestone?.(msBtn.dataset.openMilestone);
        return;
      }

      const resBtn = e.target.closest('[data-case-research]');
      if (resBtn) {
        const c = caseMap.get(resBtn.dataset.caseResearch);
        if (c) {
          const dom = domainMap.get(c.domainId);
          const openRes = nav?.openResearchWithContext || nav?.openInResearch;
          openRes?.({
            sourceType: 'case',
            sourceId: c.id,
            topicId: c.topicIds?.[0] || '',
            suggestedMode: 'modeling',
            mode: 'modeling',
            title: c.title,
            subtitle: `${dom?.name || ''} · 物理内核：${c.mathCore}`,
            formulaLatex: c.formulaLatex,
            summary: c.researchTransferKey || c.mathAbstraction || '',
            prompt:
              c.researchPrompt ||
              `请围绕「${c.title}」中的物理内核（${c.mathCore}）与跨尺度建模心法，帮我设计一个可迁移到我课题中的物理模型与近似方案。`,
            quickPrompts: [
              `请把「${c.title}」的物理抽象与变量映射表，改写成适用于我当前课题的建模模板`,
              `将「${c.title}」的物理机制迁移到新尺度或新介质时，哪些近似假设会率先失效？`,
              `请为该迁移方案设计一个可立即检验的误差预算表与最小物理实验/仿真协议`,
            ],
          });
        }
        return;
      }

      const cardTarget = e.target.closest('[data-select-case]');
      if (cardTarget) {
        const cid = cardTarget.dataset.selectCase;
        if (caseMap.has(cid)) {
          ui.selectedId = cid;
          update();
          const wb = rootEl.querySelector('#af-case-workbench');
          if (wb && !e.target.closest('#af-case-workbench')) {
            wb.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
          }
        }
      }
    });

    rootEl.addEventListener('keydown', (e) => {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      const cardTarget = e.target.closest('[data-select-case]');
      if (cardTarget && cardTarget.tagName !== 'BUTTON') {
        e.preventDefault();
        const cid = cardTarget.dataset.selectCase;
        if (caseMap.has(cid)) {
          ui.selectedId = cid;
          update();
        }
      }
    });
  }

  function mountWorkshopLazy(forceRemount = false) {
    const wsHost = rootEl.querySelector('#af-workshop-host');
    if (!wsHost) return;
    if (!forceRemount && typeof ui.workshopCleanup === 'function') {
      return;
    }

    cleanupWorkshop();
    const token = ++ui.workshopLoadToken;

    wsHost.innerHTML = `
      <div class="af-panel" aria-busy="true" style="display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;min-height:260px;text-align:center;">
        <div style="width:100%;max-width:420px;height:10px;border-radius:999px;background:var(--af-surface-2);border:1px solid var(--af-border);overflow:hidden;">
          <div style="width:52%;height:100%;background:var(--af-accent-soft);border-right:2px solid var(--af-accent);"></div>
        </div>
        <div style="font-size:13.5px;font-weight:700;color:var(--af-ink);">正在按需加载工程实战工坊引擎（6 大多物理场工坊）…</div>
        <div style="font-size:12px;color:var(--af-ink-3);">芯片液冷 × 112G PCB × 800V 电机 × 4C 电池热失控 × 航天薄壁梁 × EUV 光刻工件台</div>
      </div>
    `;

    import('./workshops/workshop-engine.js')
      .then((mod) => {
        if (token !== ui.workshopLoadToken || ui.subtab !== 'workshop' || !ui.mounted) {
          return;
        }
        if (typeof mod?.mountWorkshopView !== 'function') {
          throw new Error('实战工坊引擎未导出 mountWorkshopView 接口');
        }
        const cleanupFn = mod.mountWorkshopView(wsHost, {
          nav,
          initialWorkshopId: ui.workshopId || undefined,
          onWorkshopChange: (wid) => {
            ui.workshopId = String(wid || '').trim();
            syncCasesHash('workshop', ui.workshopId);
          },
        });
        if (token !== ui.workshopLoadToken || ui.subtab !== 'workshop' || !ui.mounted) {
          if (typeof cleanupFn === 'function') {
            try {
              cleanupFn();
            } catch {
              // ignore cleanup errors
            }
          }
          return;
        }
        ui.workshopCleanup = typeof cleanupFn === 'function' ? cleanupFn : null;
      })
      .catch((err) => {
        if (token !== ui.workshopLoadToken || ui.subtab !== 'workshop' || !ui.mounted) {
          return;
        }
        wsHost.innerHTML = `
          <div class="af-panel" role="alert" style="display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;min-height:220px;text-align:center;">
            <div style="font-size:14px;font-weight:720;color:var(--af-crimson);">工程实战工坊加载失败</div>
            <div style="font-size:12.5px;color:var(--af-ink-2);max-width:48ch;">${escapeHtml(err?.message || '模块加载异常，请重试。')}</div>
            <button type="button" class="af-btn af-btn-secondary af-btn-sm" data-workshop-retry>↻ 重试加载工坊</button>
          </div>
        `;
      });
  }

  function update({ forceWorkshopRemount = false } = {}) {
    rootEl.querySelectorAll('[data-cases-subtab]').forEach((btn) => {
      const active = btn.dataset.casesSubtab === ui.subtab;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-selected', String(active));
    });

    const casesPanel = rootEl.querySelector('#af-cases-panel');
    const wsHost = rootEl.querySelector('#af-workshop-host');

    if (ui.subtab === 'workshop') {
      cleanupDemo();
      if (casesPanel) casesPanel.hidden = true;
      if (wsHost) wsHost.hidden = false;
      mountWorkshopLazy(forceWorkshopRemount);
      return;
    }

    cleanupWorkshop();
    if (wsHost) {
      wsHost.hidden = true;
      wsHost.innerHTML = '';
    }
    if (casesPanel) casesPanel.hidden = false;

    cleanupDemo();
    const filtered = getFilteredCases();
    if (!caseMap.has(ui.selectedId)) {
      ui.selectedId = filtered[0]?.id || CASES[0]?.id || '';
    }

    const demoToggle = rootEl.querySelector('#af-case-demo-only');
    if (demoToggle) {
      demoToggle.classList.toggle('active', ui.onlyInteractive);
    }

    const domHost = rootEl.querySelector('#af-case-domain-pills');
    if (domHost) {
      domHost.innerHTML = [
        `<button type="button" class="af-pill ${ui.domainId === 'all' ? 'active' : ''}" data-domain-filter="all">全部领域 (${CASES.length})</button>`,
        ...CASE_DOMAINS.map((d) => {
          const count = CASES.filter((c) => c.domainId === d.id).length;
          return `<button type="button" class="af-pill ${ui.domainId === d.id ? 'active' : ''}" data-domain-filter="${escapeHtml(d.id)}">${escapeHtml(d.name)} (${count})</button>`;
        }),
      ].join('');
    }

    const activeCase = caseMap.get(ui.selectedId);
    const detailHost = rootEl.querySelector('#af-case-detail-host');
    if (detailHost) {
      detailHost.innerHTML = buildCaseDetailHtml(activeCase);
      if (activeCase?.demoType) {
        const mountEl = detailHost.querySelector('#af-case-demo-mount');
        if (mountEl) {
          try {
            const dispose = mountCaseDemo(mountEl, activeCase.demoType);
            if (typeof dispose === 'function') ui.demoCleanup = dispose;
          } catch (err) {
            mountEl.innerHTML = `<div class="af-empty">交互物理仿真加载失败：${escapeHtml(err?.message || '未知错误')}</div>`;
          }
        }
      }
    }

    const gridHost = rootEl.querySelector('#af-case-grid-host');
    if (gridHost) {
      if (!filtered.length) {
        gridHost.innerHTML = `<div class="af-empty">当前筛选条件下暂无物理案例。</div>`;
      } else {
        gridHost.innerHTML = filtered
          .map((c) => {
            const dom = domainMap.get(c.domainId);
            const isSel = c.id === ui.selectedId;
            return `
              <article class="af-case-card ${isSel ? 'selected' : ''}" data-select-case="${escapeHtml(c.id)}" tabindex="0">
                <div style="display:flex;flex-direction:column;gap:8px;">
                  <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:6px;">
                    <span class="af-badge">${escapeHtml(dom?.name || c.domainId)}</span>
                    ${c.demoType ? `<span class="af-badge af-badge-amber">🧪 交互仿真</span>` : ''}
                  </div>
                  <h3 class="af-topic-title">${escapeHtml(c.title)}</h3>
                  <p class="af-topic-tagline">${escapeHtml(c.subtitle)}</p>
                  <div class="af-case-metric" style="align-self:flex-start;">⚡ ${escapeHtml(c.impactMetric)}</div>
                </div>
                <div style="display:flex;flex-direction:column;gap:8px;">
                  <div class="af-topic-formula-mini">${renderLatex(c.formulaLatex, false)}</div>
                  <div style="display:flex;align-items:center;justify-content:space-between;font-size:11.5px;color:var(--af-ink-3);">
                    <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${escapeHtml(c.mathCore)}</span>
                    <span style="flex-shrink:0;">四步拆解 →</span>
                  </div>
                </div>
              </article>
            `;
          })
          .join('');
      }
    }
  }

  function selectCase(caseId) {
    ensureShell();
    ui.subtab = 'cases';
    if (caseMap.has(caseId)) {
      ui.domainId = 'all';
      ui.onlyInteractive = false;
      ui.selectedId = caseId;
    }
    update();
    const wb = rootEl.querySelector('#af-case-workbench');
    if (wb) wb.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  function openWorkshop(workshopId = '') {
    ensureShell();
    const nextId = String(workshopId || '').trim();
    const needRemount = Boolean(nextId && nextId !== ui.workshopId) || !ui.workshopCleanup;
    ui.subtab = 'workshop';
    if (nextId) ui.workshopId = nextId;
    update({ forceWorkshopRemount: needRemount });
  }

  function render(params) {
    ensureShell();
    let forceWorkshopRemount = false;
    if (params?.subtab === 'workshop' || params?.workshopId) {
      const nextId = String(params?.workshopId || '').trim();
      forceWorkshopRemount = Boolean(nextId && nextId !== ui.workshopId) || !ui.workshopCleanup;
      ui.subtab = 'workshop';
      if (nextId) ui.workshopId = nextId;
    } else if (params?.subtab === 'cases' || params?.caseId || params?.domainId) {
      ui.subtab = 'cases';
    }
    if (params?.domainId) ui.domainId = params.domainId;
    if (params?.caseId && caseMap.has(params.caseId)) {
      ui.selectedId = params.caseId;
    }
    update({ forceWorkshopRemount });
  }

  return { render, selectCase, openWorkshop, cleanup: cleanupAll };
}
