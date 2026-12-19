// 格物天枢 · QuantaForge — 物理知识星图与专题精讲视图
import { PILLARS, LEVELS, TOPICS } from './data/curriculum-data.js';
import { PHYSICS_FIRST_PRINCIPLES } from './data/fp-curriculum-physics.js';
import { MILESTONES } from './data/history-data.js';
import { CASES } from './data/cases-data.js';
import { renderLatex, renderInlineMathText } from './math-render.js';
import { store } from './store.js';
import { getLearningMode } from './core/study-mode.js';
import { extractCoachFirstPrinciples } from './core/fp-telemetry.js';
import { mountSimulationLab, getLabMeta } from './sandbox.js';
import { attachSvgPanBar } from './core/svg-pan-bar.js';
import {
  radioPlayer,
  getRadioTrack,
  hasRadioTrack,
  formatApproxMinutes,
} from './core/radio-player.js';

// Attach 40/40 physics five-dimensional first-principles skeletons to canonical TOPICS
for (const topic of TOPICS) {
  if (!topic.firstPrinciples && PHYSICS_FIRST_PRINCIPLES[topic.id]) {
    topic.firstPrinciples = PHYSICS_FIRST_PRINCIPLES[topic.id];
  }
}

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function renderSmartMath(expr, displayMode = false) {
  const s = String(expr ?? '').trim();
  if (!s) return '';
  if (s.includes('$') || s.includes('\\(') || s.includes('\\[')) {
    return renderInlineMathText(s);
  }
  return renderLatex(s, displayMode);
}

function getTopicStatus(state, topicId) {
  const entry = state?.masteredTopics?.[topicId];
  if (!entry) return 'none';
  if (typeof entry === 'string') return entry;
  return entry.level || 'none';
}

function shortNodeLabel(title) {
  const clean = String(title || '').split(/[、，,：:]/)[0].trim();
  return clean.length > 9 ? clean.slice(0, 9) + '…' : clean;
}

export function initCurriculumView(rootEl, nav) {
  const pillarMap = new Map(PILLARS.map((p) => [p.id, p]));
  const levelMap = new Map(LEVELS.map((l) => [l.id, l]));
  const topicMap = new Map(TOPICS.map((t) => [t.id, t]));
  const milestoneMap = new Map(MILESTONES.map((m) => [m.id, m]));
  const caseMap = new Map(CASES.map((c) => [c.id, c]));

  const labTopicCount = TOPICS.filter((t) => Boolean(t.labId)).length;

  const ui = {
    viewMode: 'starmap', // 'starmap' | 'grid'
    pillarId: 'all',
    level: 'all',
    onlyWithLab: false,
    query: '',
    selectedTopicId: TOPICS[0]?.id || '',
    mounted: false,
    labCleanup: null,
    panCleanup: null,
    mapScrollLeft: 0,
    mapFitMode: false,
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

  function cleanupLab() {
    if (typeof ui.labCleanup === 'function') {
      try {
        ui.labCleanup();
      } catch (_err) {
        // ignore cleanup errors
      }
    }
    ui.labCleanup = null;
  }

  function cleanupAll() {
    cleanupLab();
    cleanupPanBar();
  }

  function getFilteredTopics() {
    const q = ui.query.trim().toLowerCase();
    return TOPICS.filter((t) => {
      if (ui.pillarId !== 'all' && t.pillarId !== ui.pillarId) return false;
      if (ui.level !== 'all' && Number(t.level) !== Number(ui.level)) return false;
      if (ui.onlyWithLab && !t.labId) return false;
      if (q) {
        const pillar = pillarMap.get(t.pillarId);
        const hay = `${t.id} ${t.code} ${t.title} ${t.subtitle} ${t.tagline} ${pillar?.name || ''} ${t.formulaLatex}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }

  function renderKpiHtml(state) {
    let mastered = 0;
    let learning = 0;
    const touchedPillars = new Set();

    for (const t of TOPICS) {
      const st = getTopicStatus(state, t.id);
      if (st === 'mastered') {
        mastered += 1;
        touchedPillars.add(t.pillarId);
      } else if (st === 'learning') {
        learning += 1;
        touchedPillars.add(t.pillarId);
      }
    }

    const total = TOPICS.length || 40;
    const pct = Math.round((mastered / total) * 100);

    return `
      <section class="af-kpi-strip" style="margin-bottom:0;" aria-label="物理知识体系进度统计">
        <div class="af-kpi-item">
          <div class="af-kpi-label"><span>核心物理专题</span><span class="af-badge af-badge-mono">4 阶梯度</span></div>
          <div class="af-kpi-value">${total}<span class="af-kpi-denom"> 专题</span></div>
          <div class="af-kpi-sub">覆盖经典筑基到规范场论完整物理骨架</div>
        </div>
        <div class="af-kpi-item af-kpi-emerald">
          <div class="af-kpi-label"><span>已掌握专题</span><span class="af-badge af-badge-emerald">${pct}%</span></div>
          <div class="af-kpi-value">${mastered}<span class="af-kpi-denom"> / ${total}</span></div>
          <div class="af-kpi-sub">物理星图中将以翡翠绿节点点亮</div>
        </div>
        <div class="af-kpi-item af-kpi-amber">
          <div class="af-kpi-label"><span>正在精读中</span><span class="af-badge af-badge-amber">进行中</span></div>
          <div class="af-kpi-value">${learning}<span class="af-kpi-denom"> 专题</span></div>
          <div class="af-kpi-sub">推荐搭配每专题 4 道物理推演题巩固</div>
        </div>
        <div class="af-kpi-item af-kpi-accent">
          <div class="af-kpi-label"><span>八大物理支柱</span><span class="af-badge af-badge-accent">支柱覆盖</span></div>
          <div class="af-kpi-value">${touchedPillars.size}<span class="af-kpi-denom"> / ${PILLARS.length}</span></div>
          <div class="af-kpi-sub">贯通力学、电磁、热统、时空、量子与宇宙</div>
        </div>
      </section>
    `;
  }

  function renderStarMapHtml(filteredTopics, state) {
    const filteredIds = new Set(filteredTopics.map((t) => t.id));
    const selected = topicMap.get(ui.selectedTopicId) || filteredTopics[0] || TOPICS[0];
    const selId = selected?.id || '';
    const prereqSet = new Set(selected?.prerequisites || []);
    const nextSet = new Set(selected?.nextTopics || []);
    for (const t of TOPICS) {
      if ((t.prerequisites || []).includes(selId)) {
        nextSet.add(t.id);
      }
    }

    // Build directed dependency edges
    const edges = [];
    for (const target of TOPICS) {
      const tx = target.mapPos?.x ?? 600;
      const ty = target.mapPos?.y ?? 300;
      for (const preId of target.prerequisites || []) {
        const src = topicMap.get(preId);
        if (!src) continue;
        const sx = src.mapPos?.x ?? 600;
        const sy = src.mapPos?.y ?? 300;
        const dx = tx - sx;
        const dy = ty - sy;
        const dist = Math.hypot(dx, dy) || 1;
        const rStart = 17;
        const rEnd = 21;
        const x1 = sx + (dx / dist) * rStart;
        const y1 = sy + (dy / dist) * rStart;
        const x2 = tx - (dx / dist) * rEnd;
        const y2 = ty - (dy / dist) * rEnd;
        const mx = (x1 + x2) / 2 - (dy / dist) * Math.min(18, dist * 0.08);
        const my = (y1 + y2) / 2 + (dx / dist) * Math.min(18, dist * 0.08);

        let kind = 'normal';
        if (target.id === selId && prereqSet.has(src.id)) kind = 'prereq';
        else if (src.id === selId && nextSet.has(target.id)) kind = 'next';

        const inFilter = filteredIds.has(src.id) && filteredIds.has(target.id);
        edges.push({ x1, y1, mx, my, x2, y2, kind, inFilter });
      }
    }

    const edgeSvg = edges
      .map((e) => {
        let stroke = 'var(--af-svg-edge)';
        let width = 1.25;
        let opacity = e.inFilter ? 0.65 : 0.16;
        let marker = 'url(#af-arrow-edge)';
        if (e.kind === 'prereq') {
          stroke = 'var(--af-amber)';
          width = 2.4;
          opacity = 0.95;
          marker = 'url(#af-arrow-amber)';
        } else if (e.kind === 'next') {
          stroke = 'var(--af-accent)';
          width = 2.4;
          opacity = 0.95;
          marker = 'url(#af-arrow-accent)';
        }
        return `<path class="af-starmap-edge" d="M ${e.x1.toFixed(1)} ${e.y1.toFixed(1)} Q ${e.mx.toFixed(1)} ${e.my.toFixed(1)} ${e.x2.toFixed(1)} ${e.y2.toFixed(1)}" fill="none" stroke="${stroke}" stroke-width="${width}" stroke-opacity="${opacity}" marker-end="${marker}" />`;
      })
      .join('');

    const nodeSvg = TOPICS.map((t) => {
      const x = t.mapPos?.x ?? 600;
      const y = t.mapPos?.y ?? 300;
      const pillar = pillarMap.get(t.pillarId);
      const color = pillar?.color || '#0E7490';
      const st = getTopicStatus(state, t.id);
      const isSelected = t.id === selId;
      const isPrereq = prereqSet.has(t.id);
      const isNext = nextSet.has(t.id);
      const inFilter = filteredIds.has(t.id);
      const dimmed = !inFilter && !isSelected && !isPrereq && !isNext;

      const fill = st === 'mastered' ? 'var(--af-emerald)' : 'var(--af-svg-node-bg)';
      const stroke = isSelected
        ? 'var(--af-accent)'
        : st === 'mastered'
          ? 'var(--af-emerald)'
          : st === 'learning'
            ? 'var(--af-amber)'
            : color;
      const strokeW = isSelected ? 3.2 : st === 'learning' ? 2.6 : 2;
      const r = isSelected ? 17 : 14;
      const textFill = st === 'mastered' ? '#FFFFFF' : 'var(--af-ink)';

      const halo = isSelected
        ? `<circle cx="${x}" cy="${y}" r="24" fill="var(--af-accent-soft)" stroke="var(--af-accent)" stroke-width="1.4" stroke-dasharray="3 3" />`
        : isPrereq
          ? `<circle cx="${x}" cy="${y}" r="20" fill="var(--af-amber-soft)" stroke="var(--af-amber)" stroke-width="1.2" />`
          : isNext
            ? `<circle cx="${x}" cy="${y}" r="20" fill="var(--af-accent-soft)" stroke="var(--af-accent)" stroke-width="1.2" />`
            : '';

      const codeShort = escapeHtml((t.code || '').replace(/-0?/, '') || `L${t.level}`);
      const label = escapeHtml(shortNodeLabel(t.title));
      const labBadgeDot = t.labId
        ? `<circle class="node-lab-dot" cx="${(x + r * 0.72).toFixed(1)}" cy="${(y - r * 0.72).toFixed(1)}" r="3.6" fill="var(--af-amber)" stroke="var(--af-formula-bg)" stroke-width="1.6" />`
        : '';

      return `
        <g class="af-starmap-node ${dimmed ? 'dimmed' : ''}" data-select-topic="${escapeHtml(t.id)}" role="button" tabindex="0" aria-label="${escapeHtml(t.title)}${t.labId ? '（含交互物理仿真）' : ''}">
          ${halo}
          <circle class="node-core" cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${strokeW}" />
          ${labBadgeDot}
          <text x="${x}" y="${y + 3.5}" text-anchor="middle" font-family="var(--af-font-mono)" font-size="8.5" font-weight="700" fill="${textFill}">${st === 'mastered' ? '✓' : codeShort}</text>
          <text x="${x}" y="${y + r + 13}" text-anchor="middle" font-size="10.5" font-weight="${isSelected ? '750' : '600'}" fill="var(--af-ink)" stroke="var(--af-formula-bg)" stroke-width="3.5" paint-order="stroke">${label}</text>
        </g>
      `;
    }).join('');

    const gridLines = [103, 177, 251, 325, 399, 473, 547]
      .map(
        (gy) =>
          `<line x1="24" y1="${gy}" x2="1256" y2="${gy}" stroke="var(--af-svg-grid)" stroke-width="1" stroke-dasharray="4 6" />`
      )
      .join('');

    return `
      <div class="af-starmap-wrap">
        <div class="af-starmap-head">
          <div style="font-size:13px;font-weight:700;color:var(--af-ink);">
            ${TOPICS.length} 专题精密物理知识星图 <span style="font-weight:500;color:var(--af-ink-3);">· 点击任意节点高亮先修与后继演化路径，下方即时展开精讲与实时仿真</span>
          </div>
          <div class="af-starmap-legend">
            <span class="af-legend-item"><span class="af-dot" style="background:var(--af-emerald);"></span>已掌握</span>
            <span class="af-legend-item"><span class="af-dot" style="background:var(--af-amber);"></span>先修依赖 / 精读中</span>
            <span class="af-legend-item"><span class="af-dot" style="background:var(--af-accent);"></span>当前选中 / 后继延伸</span>
            <span class="af-legend-item"><span class="af-dot af-dot-lab"></span>含交互仿真 (${labTopicCount}/${TOPICS.length})</span>
          </div>
        </div>
        <div class="af-pan-shell">
          <div class="af-starmap-scroll">
            <svg class="af-starmap-svg" viewBox="0 0 1280 640" role="img" aria-label="格物天枢 ${TOPICS.length} 专题物理知识星图">
              <defs>
                <marker id="af-arrow-edge" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
                  <path d="M 0 1.5 L 10 5 L 0 8.5 z" fill="var(--af-svg-edge)" />
                </marker>
                <marker id="af-arrow-amber" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse">
                  <path d="M 0 1.5 L 10 5 L 0 8.5 z" fill="var(--af-amber)" />
                </marker>
                <marker id="af-arrow-accent" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse">
                  <path d="M 0 1.5 L 10 5 L 0 8.5 z" fill="var(--af-accent)" />
                </marker>
              </defs>
              ${gridLines}
              <g class="af-starmap-edges">${edgeSvg}</g>
              <g class="af-starmap-nodes">${nodeSvg}</g>
            </svg>
          </div>
        </div>
      </div>
    `;
  }

  function renderGridHtml(filteredTopics, state) {
    if (!filteredTopics.length) {
      return `<div class="af-empty">当前筛选条件下暂无匹配物理专题，请放宽支柱、梯度或搜索关键词。</div>`;
    }

    return `
      <div class="af-topic-grid">
        ${filteredTopics
          .map((t) => {
            const pillar = pillarMap.get(t.pillarId);
            const lvl = levelMap.get(t.level);
            const st = getTopicStatus(state, t.id);
            const isSel = t.id === ui.selectedTopicId;
            const statusBadge =
              st === 'mastered'
                ? `<span class="af-badge af-badge-emerald">✓ 已掌握</span>`
                : st === 'learning'
                  ? `<span class="af-badge af-badge-amber">精读中</span>`
                  : `<span class="af-badge af-badge-mono">L${t.level}</span>`;

            return `
              <article class="af-topic-card ${isSel ? 'selected' : ''} ${st === 'mastered' ? 'is-mastered' : ''}" data-select-topic="${escapeHtml(t.id)}" tabindex="0">
                <div style="display:flex;flex-direction:column;gap:8px;">
                  <div class="af-topic-card-top">
                    <span class="af-badge">
                      <span class="af-dot" style="background:${escapeHtml(pillar?.color || '#0E7490')};"></span>
                      <span>${escapeHtml(pillar?.shortName || t.pillarId)} · ${escapeHtml(t.code)}</span>
                    </span>
                    <div style="display:flex;align-items:center;gap:5px;flex-wrap:wrap;justify-content:flex-end;">
                      ${hasRadioTrack(t.id) ? `<span class="af-badge af-badge-accent">🎧 语音精讲</span>` : ''}
                      ${t.labId ? `<span class="af-badge af-badge-amber">🧪 交互仿真</span>` : ''}
                      ${statusBadge}
                    </div>
                  </div>
                  <h3 class="af-topic-title">${escapeHtml(t.title)}</h3>
                  <p class="af-topic-tagline">${renderInlineMathText(t.tagline || t.subtitle)}</p>
                </div>
                <div class="af-topic-formula-mini">${renderLatex(t.formulaLatex, false)}</div>
                <div style="display:flex;align-items:center;justify-content:space-between;font-size:11.5px;color:var(--af-ink-3);">
                  <span>${escapeHtml(lvl?.name || `第 ${t.level} 阶`)}</span>
                  <span>${(t.caseIds || []).length} 案例 · 4 推演题 →</span>
                </div>
              </article>
            `;
          })
          .join('')}
      </div>
    `;
  }

  function renderFirstPrinciplesCardHtml(topic) {
    const fp = topic?.firstPrinciples || PHYSICS_FIRST_PRINCIPLES[topic?.id];
    if (!fp) return '';

    const isTrain = getLearningMode() === 'train';
    const isDeep = fp.tier === 'deep';
    const sym = fp.symmetry || {};
    const act = fp.actionOrLaw || {};
    const dims = fp.dimensions || {};
    const keyScales = Array.isArray(dims.keyScales) ? dims.keyScales : [];
    const dimGroups = Array.isArray(dims.dimensionlessGroups) ? dims.dimensionlessGroups : [];
    const limits = Array.isArray(fp.limits) ? fp.limits : [];
    const fb = fp.failureBoundary || {};

    return `
      <section class="fp-card" aria-label="五维第一性原理透视" style="margin-top:4px;">
        <div class="fp-card-head">
          <div style="min-width:0;">
            <div class="af-wb-label" style="margin-bottom:2px;">FIVE-DIMENSIONAL FIRST PRINCIPLES · 五维第一性原理透视</div>
            <h3 class="fp-card-title" style="font-size:15.5px;">
              ⚡ 对称性 · 作用量 · 量纲与无量纲数 · 退化极限 · 失效边界
            </h3>
          </div>
          <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
            <span class="fp-tier-badge">${isDeep ? '✦ 深度五维深剖' : '◆ 标准五维骨架'}</span>
            <span class="af-badge af-badge-mono">${isTrain ? '⚔️ 训练自检模式' : '🔭 探索全展开'}</span>
          </div>
        </div>

        ${
          fp.essenceQuestion
            ? `
          <div class="af-intuition-box" style="margin:0;border-left:3px solid var(--af-accent);padding:10px 13px;">
            <strong style="color:var(--af-accent);margin-right:6px;">本质发问：</strong>
            <span>${renderInlineMathText(fp.essenceQuestion)}</span>
          </div>
        `
            : ''
        }

        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:10px;">
          <!-- 1. Symmetry & Noether -->
          <div class="fp-drop-card">
            <div style="font-size:12px;font-weight:750;color:var(--af-accent);">① 诺特定理对称性 → 守恒律</div>
            ${sym.groupOrPrinciple ? `<div><strong>对称群 / 原理：</strong>${renderInlineMathText(sym.groupOrPrinciple)}</div>` : ''}
            ${sym.conservedQuantity ? `<div><strong>对应守恒量：</strong>${renderInlineMathText(sym.conservedQuantity)}</div>` : ''}
            ${sym.noetherLink ? `<div style="color:var(--af-ink-2);">${renderInlineMathText(sym.noetherLink)}</div>` : ''}
          </div>

          <!-- 2. Action / Core Dynamics -->
          <div class="fp-drop-card">
            <div style="font-size:12px;font-weight:750;color:var(--af-accent);">② 最小作用量与核心动力学</div>
            ${act.name ? `<div><strong>原理名称：</strong>${renderInlineMathText(act.name)}</div>` : ''}
            ${act.latex ? `<div class="af-formula-box af-formula-box-sm" style="margin:3px 0;text-align:center;background:var(--af-surface);">${renderSmartMath(act.latex, true)}</div>` : ''}
            ${act.variationalMeaning ? `<div style="color:var(--af-ink-2);">${renderInlineMathText(act.variationalMeaning)}</div>` : ''}
          </div>
        </div>

        <!-- 3. Key Scales & Dimensionless Groups -->
        ${
          keyScales.length || dimGroups.length
            ? `
          <div class="fp-drop-card">
            <div style="font-size:12px;font-weight:750;color:var(--af-accent);margin-bottom:4px;">③ 主导尺度与无量纲数表</div>
            <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:10px;">
              ${
                keyScales.length
                  ? `
                <div style="display:flex;flex-direction:column;gap:5px;">
                  <div style="font-size:11.5px;font-weight:700;color:var(--af-ink-3);">特征物理尺度</div>
                  ${keyScales
                    .map(
                      (sc) => `
                    <div style="padding:6px 9px;border-radius:6px;background:var(--af-surface);border:1px solid var(--af-border);display:flex;flex-direction:column;gap:2px;">
                      <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;flex-wrap:wrap;">
                        <span>${renderSmartMath(sc.symbol, false)}</span>
                        <span class="af-badge af-badge-mono" style="font-size:10.5px;">${renderInlineMathText(sc.typicalOrder)}</span>
                      </div>
                      <div style="font-size:12px;color:var(--af-ink-2);">${renderInlineMathText(sc.meaning)}</div>
                    </div>
                  `
                    )
                    .join('')}
                </div>
              `
                  : ''
              }
              ${
                dimGroups.length
                  ? `
                <div style="display:flex;flex-direction:column;gap:5px;">
                  <div style="font-size:11.5px;font-weight:700;color:var(--af-ink-3);">主导无量纲数（决定流态/相区）</div>
                  ${dimGroups
                    .map(
                      (dg) => `
                    <div style="padding:6px 9px;border-radius:6px;background:var(--af-surface);border:1px solid var(--af-border);display:flex;flex-direction:column;gap:3px;">
                      <div style="font-weight:680;color:var(--af-ink);font-size:12px;">${renderInlineMathText(dg.name)}</div>
                      ${dg.formula ? `<div>${renderSmartMath(dg.formula, false)}</div>` : ''}
                      <div style="font-size:12px;color:var(--af-ink-2);">${renderInlineMathText(dg.physicalMeaning)}</div>
                    </div>
                  `
                    )
                    .join('')}
                </div>
              `
                  : ''
              }
            </div>
          </div>
        `
            : ''
        }

        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:10px;">
          <!-- 4. Degenerate Limits -->
          ${
            limits.length
              ? `
            <div class="fp-reveal-box" data-collapsed="${isTrain ? 'true' : 'false'}">
              <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-bottom:6px;">
                <span style="font-size:12px;font-weight:750;color:var(--af-accent);">④ 退化极限检验（${limits.length} 组）</span>
                ${
                  isTrain
                    ? `<button type="button" class="fp-reveal-trigger" data-fp-reveal-toggle>👁 先自检再揭示结论</button>`
                    : ''
                }
              </div>
              <div style="display:flex;flex-wrap:wrap;gap:5px;margin-bottom:6px;">
                ${limits
                  .map(
                    (lm) =>
                      `<span class="af-badge af-badge-mono" style="background:var(--af-surface);">${renderSmartMath(lm.limitExpr, false)}</span>`
                  )
                  .join('')}
              </div>
              <div class="fp-reveal-body" style="display:flex;flex-direction:column;gap:6px;">
                ${limits
                  .map(
                    (lm) => `
                  <div style="padding:7px 9px;border-radius:6px;background:var(--af-surface);border:1px solid var(--af-border);font-size:12.5px;line-height:1.5;">
                    <div><strong>极限 ${renderSmartMath(lm.limitExpr, false)} → </strong><span style="color:var(--af-emerald);font-weight:650;">${renderInlineMathText(lm.recovers)}</span></div>
                    <div style="color:var(--af-ink-2);margin-top:2px;">${renderInlineMathText(lm.explanation)}</div>
                  </div>
                `
                  )
                  .join('')}
              </div>
            </div>
          `
              : ''
          }

          <!-- 5. Failure Boundary -->
          <div class="fp-reveal-box" data-collapsed="${isTrain ? 'true' : 'false'}">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-bottom:6px;">
              <span style="font-size:12px;font-weight:750;color:var(--af-crimson);">⑤ 模型失效边界与更深理论</span>
              ${
                isTrain
                  ? `<button type="button" class="fp-reveal-trigger" data-fp-reveal-toggle>👁 先自检再揭示失效判据</button>`
                  : ''
              }
            </div>
            ${
              fb.criterion
                ? `<div style="margin-bottom:6px;padding:5px 8px;border-radius:6px;background:var(--af-surface);border:1px solid var(--af-crimson-border);font-size:12px;"><strong>失效判据：</strong>${renderSmartMath(fb.criterion, false)}</div>`
                : ''
            }
            <div class="fp-reveal-body" style="display:flex;flex-direction:column;gap:6px;font-size:12.5px;line-height:1.5;">
              ${fb.breaksWhen ? `<div><strong>何时崩塌：</strong>${renderInlineMathText(fb.breaksWhen)}</div>` : ''}
              ${fb.nextTheory ? `<div><strong>转入更深理论：</strong><span style="color:var(--af-accent);font-weight:650;">${renderInlineMathText(fb.nextTheory)}</span></div>` : ''}
            </div>
          </div>
        </div>

        <!-- Self-Check Prompt -->
        ${
          fp.selfCheckPrompt
            ? `
          <div class="fp-reveal-box" data-collapsed="${isTrain ? 'true' : 'false'}" style="background:var(--af-accent-soft);border-color:var(--af-accent-border);">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">
              <span style="font-size:12px;font-weight:750;color:var(--af-accent);">🧩 第一性原理自检拷问</span>
              ${
                isTrain
                  ? `<button type="button" class="fp-reveal-trigger" data-fp-reveal-toggle>👁 展开自检问题与提示</button>`
                  : ''
              }
            </div>
            <div class="fp-reveal-body" style="margin-top:6px;font-size:13px;line-height:1.6;color:var(--af-ink);">
              ${renderInlineMathText(fp.selfCheckPrompt)}
            </div>
          </div>
        `
            : ''
        }

        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;padding-top:4px;border-top:1px solid var(--af-border);">
          <span style="font-size:12px;color:var(--af-ink-3);">
            将本专题五维骨架注入防剧透苏格拉底教练，自主完成量纲与极限推演
          </span>
          <button type="button" class="af-btn af-btn-primary af-btn-sm" data-open-socratic-fp="${escapeHtml(topic.id)}">
            🧠 在苏格拉底教练中推演本专题第一性原理
          </button>
        </div>
      </section>
    `;
  }

  function renderTopicListenBtnHtml(topicId, rState) {
    const track = getRadioTrack(topicId);
    if (!track) {
      return `<button type="button" class="af-btn af-btn-ghost af-btn-xs" data-topic-open-radio title="打开物理随身听电台">🎧 打开电台</button>`;
    }
    const isCurrent = rState?.activeTrackId === track.id;
    const isPlaying = isCurrent && Boolean(rState?.isPlaying);
    const isListened = Boolean(rState?.completedIds?.has(track.id));
    const cls = `qf-listen-btn${isPlaying ? ' is-playing' : ''}${isCurrent ? ' is-current' : ''}${isListened ? ' is-listened' : ''}`;
    const inner = isPlaying
      ? `<span class="qf-eq" aria-hidden="true"><i></i><i></i><i></i></span><span>⏸ 正在收听</span>`
      : isCurrent
        ? `<span>▶ 继续收听（${escapeHtml(formatApproxMinutes(track.durationSec))}）</span>`
        : `<span>🎧 ${isListened ? '重听精讲' : '听精讲'}（${escapeHtml(formatApproxMinutes(track.durationSec))}）</span>`;
    return `<button type="button" class="${cls}" data-topic-listen="${escapeHtml(track.id)}">${inner}</button>`;
  }

  function syncCurriculumRadioButtons() {
    if (!ui.mounted) return;
    const rState = radioPlayer.getState();
    rootEl.querySelectorAll('[data-topic-listen]').forEach((btn) => {
      const id = btn.dataset.topicListen;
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
          : `<span>🎧 ${isListened ? '重听精讲' : '听精讲'}（${escapeHtml(formatApproxMinutes(track.durationSec))}）</span>`;
    });
  }

  function renderWorkbenchHtml(topic, state) {
    if (!topic) {
      return `<div class="af-empty">点击上方星图节点或物理专题卡片，展开专题精讲工作台。</div>`;
    }

    const rState = radioPlayer.getState();
    const pillar = pillarMap.get(topic.pillarId);
    const lvl = levelMap.get(topic.level);
    const st = getTopicStatus(state, topic.id);

    const prereqChips = (topic.prerequisites || [])
      .map((id) => topicMap.get(id))
      .filter(Boolean)
      .map(
        (pt) =>
          `<button type="button" class="af-chip" data-select-topic="${escapeHtml(pt.id)}">← ${escapeHtml(pt.code)} ${escapeHtml(shortNodeLabel(pt.title))}</button>`
      )
      .join('');

    const nextIds = new Set(topic.nextTopics || []);
    for (const candidate of TOPICS) {
      if ((candidate.prerequisites || []).includes(topic.id)) nextIds.add(candidate.id);
    }
    const nextChips = [...nextIds]
      .map((id) => topicMap.get(id))
      .filter(Boolean)
      .map(
        (nt) =>
          `<button type="button" class="af-chip" data-select-topic="${escapeHtml(nt.id)}">${escapeHtml(nt.code)} ${escapeHtml(shortNodeLabel(nt.title))} →</button>`
      )
      .join('');

    const historyIdList = topic.historyIds || topic.milestoneIds || [];
    const milestoneChips = historyIdList
      .map((id) => milestoneMap.get(id))
      .filter(Boolean)
      .map(
        (m) =>
          `<button type="button" class="af-chip" data-open-milestone="${escapeHtml(m.id)}">⏳ ${escapeHtml(m.yearLabel)} · ${escapeHtml(m.title)}</button>`
      )
      .join('');

    const caseChips = (topic.caseIds || [])
      .map((id) => caseMap.get(id))
      .filter(Boolean)
      .map(
        (c) =>
          `<button type="button" class="af-chip" data-open-case="${escapeHtml(c.id)}">💡 ${escapeHtml(c.title)}</button>`
      )
      .join('');

    const idx = TOPICS.findIndex((t) => t.id === topic.id);
    const prevTopic = idx > 0 ? TOPICS[idx - 1] : null;
    const nextTopic = idx >= 0 && idx < TOPICS.length - 1 ? TOPICS[idx + 1] : null;

    return `
      <section class="af-workbench" id="af-topic-workbench" aria-label="物理专题精讲工作台">
        <div class="af-wb-header">
          <div style="min-width:0;flex:1 1 360px;">
            <div style="display:flex;align-items:center;flex-wrap:wrap;gap:7px;">
              <span class="af-badge">
                <span class="af-dot" style="background:${escapeHtml(pillar?.color || '#0E7490')};"></span>
                <span>${escapeHtml(pillar?.name || topic.pillarId)}</span>
              </span>
              <span class="af-badge af-badge-mono">${escapeHtml(topic.code)}</span>
              <span class="af-badge af-badge-accent">L${topic.level} · ${escapeHtml(lvl?.name || '')}</span>
              ${
                topic.labId
                  ? `<button type="button" class="af-badge af-badge-amber af-badge-btn" data-scroll-topic-lab="1">🧪 内置物理仿真实验室 ↓</button>`
                  : ''
              }
            </div>
            <h2 class="af-wb-title">${escapeHtml(topic.title)}</h2>
            <p class="af-wb-subtitle">${renderInlineMathText(topic.subtitle || topic.tagline)}</p>
          </div>

          <div style="display:flex;flex-direction:column;align-items:flex-end;gap:8px;flex-shrink:0;">
            ${renderTopicListenBtnHtml(topic.id, rState)}
            <div class="af-wb-status-bar" role="group" aria-label="专题掌握状态">
              <button type="button" class="af-btn af-btn-xs ${st === 'none' ? 'af-btn-ink' : 'af-btn-secondary'}" data-set-status="none">未开启</button>
              <button type="button" class="af-btn af-btn-xs ${st === 'learning' ? 'af-btn-ink' : 'af-btn-secondary'}" data-set-status="learning">精读中</button>
              <button type="button" class="af-btn af-btn-xs ${st === 'mastered' ? 'af-btn-emerald' : 'af-btn-secondary'}" data-set-status="mastered">✓ 已掌握</button>
            </div>
          </div>
        </div>

        <div class="af-formula-box" aria-label="专题核心主方程">
          ${renderLatex(topic.formulaLatex, true)}
        </div>

        <div class="af-wb-grid">
          <div class="af-wb-section">
            <div class="af-wb-label">01 · 物理图像与第一性原理直觉</div>
            <div class="af-intuition-box">${renderInlineMathText(topic.intuition)}</div>

            <div class="af-wb-label" style="margin-top:8px;">02 · 核心定律、推导骨架与实验检验</div>
            <div class="af-theorem-list">
              ${(topic.theoremSkeleton || [])
                .map(
                  (th) => `
                    <div class="af-theorem-card">
                      <div class="af-theorem-name">${escapeHtml(th.name)}</div>
                      <div class="af-theorem-stmt">${renderInlineMathText(th.statement)}</div>
                      <div class="af-theorem-proof"><strong>推导骨架与检验：</strong>${renderInlineMathText(th.proofIdea)}</div>
                    </div>
                  `
                )
                .join('')}
            </div>
          </div>

          <div class="af-wb-section">
            <div class="af-wb-label">03 · 核心方程组</div>
            <div class="af-eq-list">
              ${(topic.keyEquations || [])
                .map(
                  (eq) => `
                    <div class="af-eq-item">
                      <div class="af-eq-label">${escapeHtml(eq.label)}</div>
                      <div>${renderLatex(eq.latex, true)}</div>
                    </div>
                  `
                )
                .join('')}
            </div>

            <div class="af-wb-label" style="margin-top:8px;">04 · 理论演化脉络与跨模块联动</div>
            <div class="af-card" style="display:flex;flex-direction:column;gap:12px;">
              <div>
                <div style="font-size:12px;font-weight:650;color:var(--af-ink-3);margin-bottom:6px;">先修基石专题</div>
                <div class="af-chip-list">${prereqChips || '<span style="font-size:12.5px;color:var(--af-ink-3);">本专题为该物理方向起点</span>'}</div>
              </div>
              <div>
                <div style="font-size:12px;font-weight:650;color:var(--af-ink-3);margin-bottom:6px;">后继延伸专题</div>
                <div class="af-chip-list">${nextChips || '<span style="font-size:12.5px;color:var(--af-ink-3);">本专题已达当前理论前沿节点</span>'}</div>
              </div>
              ${
                milestoneChips
                  ? `<div>
                      <div style="font-size:12px;font-weight:650;color:var(--af-ink-3);margin-bottom:6px;">关联物理史里程碑</div>
                      <div class="af-chip-list">${milestoneChips}</div>
                    </div>`
                  : ''
              }
              ${
                caseChips
                  ? `<div>
                      <div style="font-size:12px;font-weight:650;color:var(--af-ink-3);margin-bottom:6px;">关联现代科技与跨界案例</div>
                      <div class="af-chip-list">${caseChips}</div>
                    </div>`
                  : ''
              }
            </div>
          </div>
        </div>

        ${renderFirstPrinciplesCardHtml(topic)}

        ${
          topic.labId
            ? `
              <div class="af-topic-lab-wrap">
                <div class="af-topic-lab-head">
                  <div class="af-topic-lab-title">
                    🧪 ${escapeHtml(getLabMeta(topic.labId)?.title || '实时可交互物理仿真实验室')}
                  </div>
                  <span class="af-badge af-badge-mono af-badge-amber">LIVE PHYSICS LAB · POE</span>
                </div>
                <div id="af-topic-lab-mount"></div>
              </div>
            `
            : ''
        }

        <div class="af-wb-cta-bar">
          <div class="af-wb-cta-group">
            <button type="button" class="af-btn af-btn-primary" data-start-dojo="${escapeHtml(topic.id)}">
              ⚔️ 刷本专题推演题
            </button>
            <button type="button" class="af-btn af-btn-secondary" data-open-research="${escapeHtml(topic.id)}">
              🔬 携上下文进 AI 科研台
            </button>
          </div>
          <div class="af-wb-cta-group">
            ${
              prevTopic
                ? `<button type="button" class="af-btn af-btn-ghost af-btn-sm" data-select-topic="${escapeHtml(prevTopic.id)}">← 上一专题</button>`
                : ''
            }
            ${
              nextTopic
                ? `<button type="button" class="af-btn af-btn-ghost af-btn-sm" data-select-topic="${escapeHtml(nextTopic.id)}">下一专题 →</button>`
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
            <h1 class="af-page-title">物理知识体系与精密星图</h1>
            <p class="af-page-sub">八大物理支柱 × ${TOPICS.length} 核心专题 × 四阶深度梯度 · ${labTopicCount}/${TOPICS.length} 全量内置交互仿真实验室</p>
          </div>
          <div class="af-seg-tabs" role="tablist" aria-label="物理知识体系视图模式">
            <button type="button" class="af-seg-tab active" data-cur-mode="starmap" role="tab">✦ 精密物理星图</button>
            <button type="button" class="af-seg-tab" data-cur-mode="grid" role="tab">⊞ 专题卡片网格</button>
          </div>
        </div>

        <div id="af-cur-kpi-host"></div>

        <div class="af-cur-controls">
          <div class="af-pills" id="af-cur-pillar-pills" aria-label="按八大物理支柱筛选"></div>
          <div class="af-cur-row">
            <div class="af-pills" id="af-cur-level-pills" aria-label="按四阶梯度筛选"></div>
            <button type="button" id="af-cur-lab-only" class="af-pill">🧪 仅看含交互仿真 (${labTopicCount}/${TOPICS.length})</button>
            <div class="af-search-wrap">
              <span class="af-search-icon" aria-hidden="true">⌕</span>
              <input id="af-cur-search" class="af-input" type="search" placeholder="检索物理专题名、代号或方程关键词..." autocomplete="off" />
            </div>
          </div>
        </div>

        <div id="af-cur-stage-host"></div>
        <div id="af-cur-workbench-host"></div>
      </div>
    `;

    const searchInput = rootEl.querySelector('#af-cur-search');
    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        ui.query = e.target.value || '';
        updateDynamicRegions();
      });
    }

    rootEl.addEventListener('click', (e) => {
      const topicListenBtn = e.target.closest('[data-topic-listen]');
      if (topicListenBtn) {
        radioPlayer.toggleTrack(topicListenBtn.dataset.topicListen, { channel: 'topics' });
        return;
      }

      const openRadioBtn = e.target.closest('[data-topic-open-radio]');
      if (openRadioBtn) {
        radioPlayer.openRadioDrawer('topics');
        return;
      }

      const modeBtn = e.target.closest('[data-cur-mode]');
      if (modeBtn) {
        ui.viewMode = modeBtn.dataset.curMode;
        updateDynamicRegions();
        return;
      }

      const pillarBtn = e.target.closest('[data-pillar-filter]');
      if (pillarBtn) {
        ui.pillarId = pillarBtn.dataset.pillarFilter;
        updateDynamicRegions();
        return;
      }

      const levelBtn = e.target.closest('[data-level-filter]');
      if (levelBtn) {
        ui.level = levelBtn.dataset.levelFilter;
        updateDynamicRegions();
        return;
      }

      const labOnlyBtn = e.target.closest('#af-cur-lab-only');
      if (labOnlyBtn) {
        ui.onlyWithLab = !ui.onlyWithLab;
        const list = getFilteredTopics();
        if (list.length && !list.some((t) => t.id === ui.selectedTopicId)) {
          ui.selectedTopicId = list[0].id;
        }
        updateDynamicRegions();
        return;
      }

      const scrollLabBtn = e.target.closest('[data-scroll-topic-lab]');
      if (scrollLabBtn) {
        const labMount = rootEl.querySelector('#af-topic-lab-mount');
        if (labMount) {
          labMount.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
        return;
      }

      const statusBtn = e.target.closest('[data-set-status]');
      if (statusBtn && ui.selectedTopicId) {
        const nextStatus = statusBtn.dataset.setStatus;
        store.setTopicStatus(ui.selectedTopicId, nextStatus);
        const labels = { none: '未开启', learning: '精读中', mastered: '已掌握' };
        nav?.toast?.(`已将物理专题标记为「${labels[nextStatus] || nextStatus}」`, nextStatus === 'mastered' ? 'success' : 'info');
        nav?.refreshIndicators?.();
        updateDynamicRegions();
        return;
      }

      const dojoBtn = e.target.closest('[data-start-dojo]');
      if (dojoBtn) {
        const fn = nav?.openDojoForTopic || nav?.startTopicDojo;
        fn?.(dojoBtn.dataset.startDojo);
        return;
      }

      const revealBtn = e.target.closest('[data-fp-reveal-toggle]');
      if (revealBtn) {
        const box = revealBtn.closest('.fp-reveal-box');
        if (box) {
          const isCol = box.dataset.collapsed === 'true';
          box.dataset.collapsed = isCol ? 'false' : 'true';
          revealBtn.textContent = isCol ? '🙈 收起自检揭示' : '👁 先自检再揭示';
        }
        return;
      }

      const socFpBtn = e.target.closest('[data-open-socratic-fp]');
      if (socFpBtn) {
        const t = topicMap.get(socFpBtn.dataset.openSocraticFp);
        if (t) {
          const pillar = pillarMap.get(t.pillarId);
          const fp = t.firstPrinciples || PHYSICS_FIRST_PRINCIPLES[t.id] || null;
          const payload = {
            sourceType: 'topic',
            sourceId: t.id,
            topicId: t.id,
            pillarId: t.pillarId,
            forceSocratic: true,
            suggestedMode: 'socratic',
            mode: 'socratic',
            title: t.title,
            subtitle: `${pillar?.name || ''} · ${t.code} · 第一性原理苏格拉底推演`,
            formulaLatex: t.formulaLatex,
            summary: fp?.essenceQuestion || t.intuition || t.tagline || '',
            firstPrinciples: extractCoachFirstPrinciples(t),
            prompt: `请针对「${t.title}」的五维第一性原理（对称性、最小作用量、主导无量纲数、退化极限与失效边界），向我提出第一个摸底反问，引导我自主推演，不要直接给出结论。`,
          };
          if (typeof nav?.openInResearch === 'function') nav.openInResearch(payload);
          else nav?.openResearchWithContext?.(payload);
        }
        return;
      }

      const resBtn = e.target.closest('[data-open-research]');
      if (resBtn) {
        const t = topicMap.get(resBtn.dataset.openResearch);
        if (t) {
          const pillar = pillarMap.get(t.pillarId);
          const payload = {
            sourceType: 'topic',
            sourceId: t.id,
            topicId: t.id,
            pillarId: t.pillarId,
            suggestedMode: 'intuition',
            mode: 'intuition',
            title: t.title,
            subtitle: `${pillar?.name || ''} · ${t.code}`,
            formulaLatex: t.formulaLatex,
            summary: t.intuition || t.tagline || '',
            firstPrinciples: extractCoachFirstPrinciples(t),
            prompt: t.researchPrompt || `请从第一性原理与物理图像出发，深推「${t.title}」的核心方程、近似成立条件与实验验证方法。`,
            quickPrompts: [
              `请用第一性原理与量纲分析帮我彻底建立「${t.title}」的物理图像`,
              `请给出「${t.title}」核心方程的推导骨架、极限退化与失效边界`,
              `「${t.title}」在现代实验物理或工程建模中有哪些关键应用与测量手段？`,
            ],
          };
          if (typeof nav?.openResearchWithContext === 'function') nav.openResearchWithContext(payload);
          else nav?.openInResearch?.(payload);
        }
        return;
      }

      const msBtn = e.target.closest('[data-open-milestone]');
      if (msBtn) {
        nav?.openMilestone?.(msBtn.dataset.openMilestone);
        return;
      }

      const csBtn = e.target.closest('[data-open-case]');
      if (csBtn) {
        nav?.openCase?.(csBtn.dataset.openCase);
        return;
      }

      const topicTarget = e.target.closest('[data-select-topic]');
      if (topicTarget) {
        const tid = topicTarget.dataset.selectTopic;
        if (topicMap.has(tid)) {
          ui.selectedTopicId = tid;
          updateDynamicRegions();
          const wb = rootEl.querySelector('#af-topic-workbench');
          if (wb && !e.target.closest('#af-topic-workbench')) {
            wb.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
          }
        }
      }
    });

    rootEl.addEventListener('keydown', (e) => {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      const topicTarget = e.target.closest('[data-select-topic]');
      if (topicTarget && topicTarget.tagName !== 'BUTTON') {
        e.preventDefault();
        const tid = topicTarget.dataset.selectTopic;
        if (topicMap.has(tid)) {
          ui.selectedTopicId = tid;
          updateDynamicRegions();
        }
      }
    });

    store.subscribe(() => {
      if (ui.mounted && rootEl.classList.contains('active')) {
        updateDynamicRegions();
      }
    });

    radioPlayer.subscribe((_rState, reason) => {
      if (reason === 'time') return;
      syncCurriculumRadioButtons();
    });
  }

  function updateDynamicRegions() {
    cleanupLab();
    const state = store.getState();
    const filtered = getFilteredTopics();

    rootEl.querySelectorAll('[data-cur-mode]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.curMode === ui.viewMode);
    });

    const labOnlyBtn = rootEl.querySelector('#af-cur-lab-only');
    if (labOnlyBtn) {
      labOnlyBtn.classList.toggle('active', ui.onlyWithLab);
    }

    const kpiHost = rootEl.querySelector('#af-cur-kpi-host');
    if (kpiHost) kpiHost.innerHTML = renderKpiHtml(state);

    const pillarHost = rootEl.querySelector('#af-cur-pillar-pills');
    if (pillarHost) {
      pillarHost.innerHTML = [
        `<button type="button" class="af-pill ${ui.pillarId === 'all' ? 'active' : ''}" data-pillar-filter="all">全部支柱 (${TOPICS.length})</button>`,
        ...PILLARS.map((p) => {
          const count = TOPICS.filter((t) => t.pillarId === p.id).length;
          return `
            <button type="button" class="af-pill ${ui.pillarId === p.id ? 'active' : ''}" data-pillar-filter="${escapeHtml(p.id)}">
              <span class="af-dot" style="background:${escapeHtml(p.color)};"></span>
              <span>${escapeHtml(p.shortName)} (${count})</span>
            </button>
          `;
        }),
      ].join('');
    }

    const levelHost = rootEl.querySelector('#af-cur-level-pills');
    if (levelHost) {
      levelHost.innerHTML = [
        `<button type="button" class="af-pill ${ui.level === 'all' ? 'active' : ''}" data-level-filter="all">全部梯度</button>`,
        ...LEVELS.map(
          (l) =>
            `<button type="button" class="af-pill ${String(ui.level) === String(l.id) ? 'active' : ''}" data-level-filter="${l.id}">L${l.id} ${escapeHtml(l.name)}</button>`
        ),
      ].join('');
    }

    if (!topicMap.has(ui.selectedTopicId)) {
      ui.selectedTopicId = filtered[0]?.id || TOPICS[0]?.id || '';
    }

    const stageHost = rootEl.querySelector('#af-cur-stage-host');
    if (stageHost) {
      const prevScroll = stageHost.querySelector('.af-starmap-scroll');
      if (prevScroll && !ui.mapFitMode) {
        ui.mapScrollLeft = prevScroll.scrollLeft;
      }
      cleanupPanBar();
      stageHost.innerHTML =
        ui.viewMode === 'starmap'
          ? renderStarMapHtml(filtered, state)
          : renderGridHtml(filtered, state);
      if (ui.viewMode === 'starmap') {
        const scrollEl = stageHost.querySelector('.af-starmap-scroll');
        if (scrollEl) {
          ui.panCleanup = attachSvgPanBar(scrollEl, {
            initialScrollLeft: ui.mapScrollLeft,
            initialFit: ui.mapFitMode,
            sliderAriaLabel: '横向拖动浏览完整星图',
            onStateChange: ({ scrollLeft, isFit }) => {
              ui.mapScrollLeft = scrollLeft;
              ui.mapFitMode = isFit;
            },
          });
        }
      }
    }

    const activeTopic = topicMap.get(ui.selectedTopicId);
    const wbHost = rootEl.querySelector('#af-cur-workbench-host');
    if (wbHost) {
      wbHost.innerHTML = renderWorkbenchHtml(activeTopic, state);
      if (activeTopic?.labId) {
        const mountEl = wbHost.querySelector('#af-topic-lab-mount');
        if (mountEl) {
          try {
            const dispose = mountSimulationLab(mountEl, activeTopic.labId, {
              topicId: activeTopic.id,
              pillarId: activeTopic.pillarId,
              onAskCoach: (simSnapshot) => {
                const pillar = pillarMap.get(activeTopic.pillarId);
                const payload = {
                  sourceType: 'lab_poe',
                  sourceId: activeTopic.labId,
                  topicId: activeTopic.id,
                  pillarId: activeTopic.pillarId,
                  forceSocratic: true,
                  suggestedMode: 'socratic',
                  mode: 'socratic',
                  title: `${activeTopic.title} · 仿真误差复盘`,
                  subtitle: `${pillar?.shortName || ''} · ${activeTopic.code} · POE 物理实验`,
                  formulaLatex: activeTopic.formulaLatex,
                  summary: activeTopic.intuition || activeTopic.tagline || '',
                  firstPrinciples: extractCoachFirstPrinciples(activeTopic),
                  simSnapshot,
                  prompt: `我刚完成「${activeTopic.title}」物理仿真的先验押注与实验观测（押注：${simSnapshot?.prediction ?? '未填'}，观测：${simSnapshot?.observed ?? '见快照'}）。请不要直接给我答案，用苏格拉底反问帮我从量纲与主导物理机制定位误差根源。`,
                };
                if (typeof nav?.openInResearch === 'function') nav.openInResearch(payload);
                else nav?.openResearchWithContext?.(payload);
              },
            });
            if (typeof dispose === 'function') ui.labCleanup = dispose;
          } catch (err) {
            mountEl.innerHTML = `<div class="af-empty">物理仿真实验加载失败：${escapeHtml(err?.message || '未知错误')}</div>`;
          }
        }
      }
    }
  }

  function selectTopic(topicId) {
    ensureShell();
    if (topicMap.has(topicId)) {
      ui.selectedTopicId = topicId;
    }
    updateDynamicRegions();
    const wb = rootEl.querySelector('#af-topic-workbench');
    if (wb) {
      wb.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }

  function filterByPillar(pillarId) {
    ensureShell();
    ui.pillarId = pillarId && pillarMap.has(pillarId) ? pillarId : 'all';
    const list = getFilteredTopics();
    if (list.length && !list.some((t) => t.id === ui.selectedTopicId)) {
      ui.selectedTopicId = list[0].id;
    }
    updateDynamicRegions();
  }

  function render(params) {
    ensureShell();
    if (params?.pillarId) ui.pillarId = params.pillarId;
    if (params?.topicId && topicMap.has(params.topicId)) {
      ui.selectedTopicId = params.topicId;
    }
    updateDynamicRegions();
  }

  return { render, selectTopic, filterByPillar, cleanup: cleanupAll };
}
