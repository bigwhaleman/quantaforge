// 格物天枢 · QuantaForge V3.3 — 工程实战工坊交互引擎（6 大工坊按需动态 import 懒加载）
// 导出契约：mountWorkshopView(containerEl, opts = { nav, initialWorkshopId, onWorkshopChange }) -> cleanup()

import { WORKSHOPS, getWorkshopMeta } from './workshop-data.js';
import { evaluateStage4_34 } from './workshop-meta-34.js';
import { evaluateStage4_56 } from './workshop-meta-56.js';
import { renderLatex, renderInlineMathText } from '../math-render.js';
import {
  getLearningMode,
  setLearningMode,
  onLearningModeChange,
} from '../core/study-mode.js';
import {
  recordFpEvent,
  setLatestSimSnapshot,
  getRadarSummary,
} from '../core/fp-telemetry.js';
import {
  radioPlayer,
  hasRadioTrack,
  getRadioTrack,
  getChannelStats,
  formatApproxMinutes,
  formatCompactMinutes,
} from '../core/radio-player.js';

const PROGRESS_STORAGE_KEY = 'quantaforge_workshop_progress_v1';

const LAB_LOADERS = {
  'ai-chip-cooling': () => import('./workshop-ai-cooling.js').then((m) => m.mountAiCoolingLab),
  'pcb-112g-em-thermal': () => import('./workshop-pcb-em.js').then((m) => m.mountPcbEmLab),
  'ev-motor-em-thermal': () => import('./workshop-ev-motor.js').then((m) => m.mountEvMotorLab),
  'ev-battery-thermal-runaway': () => import('./workshop-battery-runaway.js').then((m) => m.mountBatteryRunawayLab),
  'aerospace-beam-aeroelastic': () => import('./workshop-aero-beam.js').then((m) => m.mountAeroBeamLab),
  'litho-stage-isolation-thermal': () => import('./workshop-litho-stage.js').then((m) => m.mountLithoStageLab),
};

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function loadProgressMap() {
  try {
    if (typeof localStorage === 'undefined') return {};
    const raw = localStorage.getItem(PROGRESS_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : {};
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function saveProgressMap(map) {
  try {
    if (typeof localStorage === 'undefined') return;
    localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(map));
  } catch {
    // ignore storage errors
  }
}

function getWorkshopProgress(allProgress, wsId) {
  const cur = allProgress[wsId];
  if (cur && typeof cur === 'object') {
    return {
      unlockedStage: Math.max(1, Math.min(4, Number(cur.unlockedStage) || 1)),
      freeUnlocked: Boolean(cur.freeUnlocked),
      passedStages: Array.isArray(cur.passedStages) ? [...new Set(cur.passedStages)] : [],
      results: cur.results && typeof cur.results === 'object' ? { ...cur.results } : {},
    };
  }
  return {
    unlockedStage: 1,
    freeUnlocked: false,
    passedStages: [],
    results: {},
  };
}

function evaluateStage4Acceptance(wsId, labHandle) {
  if (!labHandle) {
    return { passed: false, passRatio: 0, items: [], message: '仿真器正在加载或尚未初始化。' };
  }

  if (wsId === 'ai-chip-cooling' || wsId === 'pcb-112g-em-thermal') {
    const solved = labHandle.getSolved();
    const rawState = labHandle.getState();
    const activeCf = Object.entries(rawState?.toggles || {})
      .filter(([, v]) => Boolean(v))
      .map(([k]) => k);

    if (wsId === 'ai-chip-cooling') {
      const items = [
        { label: '反事实开关全部关闭（真实物理）', ok: activeCf.length === 0, val: activeCf.length === 0 ? '真实物理' : `开启 ${activeCf.length} 项` },
        { label: '芯片热功耗 Q ≥ 1000 W', ok: solved.params.powerW >= 1000, val: `${Math.round(solved.params.powerW)} W` },
        { label: '结温 T_j ≤ 85 °C', ok: solved.checks.tj, val: `${solved.tJunctionC.toFixed(1)} °C` },
        { label: '微通道泵功 P_pump ≤ 18 W', ok: solved.checks.pump, val: `${solved.pumpPowerW.toFixed(2)} W` },
        { label: '沸腾安全比 q\'\'/q\'\'_CHF ≤ 75%', ok: solved.checks.chf, val: `${(solved.chfRatio * 100).toFixed(1)}%` },
      ];
      const passed = items.every((x) => x.ok);
      const passRatio = items.filter((x) => x.ok).length / items.length;
      return {
        passed,
        passRatio,
        items,
        message: passed
          ? '全部 5 项千瓦级 AI 液冷工程红线验收通过！'
          : activeCf.length > 0
            ? '请先关闭反事实物理开关，再在真实物理模型下调参达标。'
            : '尚有红线未进入绿区，请参考下方实时核对项继续优化参数。',
      };
    }

    // pcb-112g-em-thermal
    const items = [
      { label: '反事实开关全部关闭（真实物理）', ok: activeCf.length === 0, val: activeCf.length === 0 ? '真实物理' : `开启 ${activeCf.length} 项` },
      { label: '走线长度 L ≥ 15 cm', ok: solved.params.lengthCm >= 15, val: `${Math.round(solved.params.lengthCm)} cm` },
      { label: '28 GHz 插损 |S₂₁| ≤ 18 dB', ok: solved.checks.s21, val: `${solved.s21Db.toFixed(2)} dB` },
      { label: '回波损耗 S₁₁ ≤ -14 dB', ok: solved.checks.s11, val: `${solved.s11Db.toFixed(1)} dB` },
      { label: 'PAM4 眼高裕度 ≥ 35%', ok: solved.checks.eye, val: `${solved.eyeHeightPct.toFixed(1)}%` },
      { label: '铜箔温升 ΔT ≤ 35 °C', ok: solved.checks.dt, val: `+${solved.deltaTC.toFixed(1)} °C` },
    ];
    const passed = items.every((x) => x.ok);
    const passRatio = items.filter((x) => x.ok).length / items.length;
    return {
      passed,
      passRatio,
      items,
      message: passed
        ? '全部 6 项 112G PAM4 电磁-热协同工程红线验收通过！'
        : activeCf.length > 0
          ? '请先关闭反事实物理开关，再在真实电磁-热耦合模型下调参达标。'
          : '尚有红线未达标，请根据核对项协同调整基材、阻抗、粗糙度与散热。',
    };
  }

  const delegated = evaluateStage4_34(wsId, labHandle) || evaluateStage4_56(wsId, labHandle);
  if (delegated) return delegated;

  return { passed: false, passRatio: 0, items: [], message: '未找到该工坊的实机验收规则。' };
}

/**
 * Mounts the QuantaForge Engineering Practice Workshop MVP inside `containerEl`.
 * Returns a synchronous cleanup() function.
 */
export function mountWorkshopView(containerEl, opts = {}) {
  if (!containerEl) return () => {};
  const nav = opts.nav || {};
  const onWorkshopChange = typeof opts.onWorkshopChange === 'function' ? opts.onWorkshopChange : null;

  const progressMap = loadProgressMap();
  const initialMeta = getWorkshopMeta(opts.initialWorkshopId);

  const ui = {
    workshopId: initialMeta.id,
    mode: getLearningMode(),
    capsuleOpen: false,
    stepsCollapsedInTrain: true,
    activeStage: 1,
    draftSelection: {}, // { [stage]: optionId | sliderVal }
    activeLab: null,
    labLoadToken: 0,
    disposed: false,
  };

  function getCurProgress() {
    return getWorkshopProgress(progressMap, ui.workshopId);
  }

  function commitProgress(nextProg) {
    progressMap[ui.workshopId] = nextProg;
    saveProgressMap(progressMap);
  }

  function destroyActiveLab() {
    ui.labLoadToken += 1;
    if (ui.activeLab && typeof ui.activeLab.cleanup === 'function') {
      try {
        ui.activeLab.cleanup();
      } catch {
        // ignore cleanup error
      }
    }
    ui.activeLab = null;
  }

  function buildOverallProgressHtml() {
    const totalWs = WORKSHOPS.length;
    let clearedWs = 0;
    let clearedStages = 0;
    for (const w of WORKSHOPS) {
      const p = getWorkshopProgress(progressMap, w.id);
      const cnt = p.passedStages.length;
      clearedStages += Math.min(4, cnt);
      if (cnt >= 4) clearedWs += 1;
    }
    const totalStages = totalWs * 4;
    const pct = totalStages > 0 ? Math.round((clearedStages / totalStages) * 100) : 0;
    const allDone = clearedWs >= totalWs && totalWs > 0;
    return `
      <div class="ws-progress-bar">
        <div class="ws-progress-meta">
          <span class="ws-progress-title">🛠 多物理场工程实战工坊总进度</span>
          <span class="ws-progress-count${allDone ? ' is-all-done' : ''}">
            ${allDone ? `✓ 已全部通关 ${clearedWs}/${totalWs} 个多物理场工坊` : `已通关 ${clearedWs}/${totalWs} 个多物理场工坊`}
          </span>
        </div>
        <div class="ws-progress-track-wrap" aria-label="总闯关进度 ${clearedStages}/${totalStages}">
          <div class="ws-progress-track">
            <div class="ws-progress-fill${allDone ? ' is-all-done' : ''}" style="width:${pct}%;"></div>
          </div>
          <span class="ws-progress-pct">${clearedStages}/${totalStages} 关</span>
        </div>
      </div>
    `;
  }

  function buildWorkshopRadioBannerHtml(rState = radioPlayer.getState()) {
    const wsStats = getChannelStats('workshops', rState?.completedIds);
    const totalCount = wsStats.count || WORKSHOPS.length;
    const isWsPlaying = Boolean(
      rState?.isPlaying && rState?.activeTrack?.channel === 'workshops'
    );
    const durLabel =
      wsStats.totalDurationSec > 0
        ? formatApproxMinutes(wsStats.totalDurationSec)
        : '约 12 分钟';
    return `
      <div class="qf-ws-radio-banner" role="region" aria-label="工程实战工坊随身听">
        <div class="qf-his-radio-left">
          <span class="qf-ws-radio-icon" aria-hidden="true">🎧</span>
          <div style="min-width:0;">
            <p class="qf-his-radio-title">
              <span>工程实战工坊随身听 · ${totalCount} 讲连播</span>
              <span class="qf-channel-pill is-workshops">工坊</span>
            </p>
            <p class="qf-his-radio-sub">
              闭眼听透六大多物理场第一瓶颈与 Pareto 权衡 · 已听 ${wsStats.listenedCount}/${totalCount} 讲（共${durLabel}）
            </p>
          </div>
        </div>
        <div class="qf-his-radio-actions">
          <button
            type="button"
            class="af-btn af-btn-primary af-btn-sm"
            data-ws-radio-channel
          >
            ${isWsPlaying ? '⏸ 暂停连播' : `▶ 连播 ${totalCount} 讲`}
          </button>
          <button
            type="button"
            class="af-btn af-btn-secondary af-btn-sm"
            data-ws-radio-drawer
          >
            📋 展开节目单
          </button>
        </div>
      </div>
    `;
  }

  function buildWorkshopListenBtnHtml(ws, rState = radioPlayer.getState()) {
    const trackId = `ws-${ws.id}`;
    if (!hasRadioTrack(trackId)) return '';
    const track = getRadioTrack(trackId);
    const isCurrent = rState?.activeTrackId === trackId;
    const isPlaying = isCurrent && Boolean(rState?.isPlaying);
    const isListened = Boolean(rState?.completedIds?.has(trackId));
    const compactMin = formatCompactMinutes(track?.durationSec);
    const stateCls = isPlaying
      ? ' is-playing'
      : isCurrent
        ? ' is-current'
        : isListened
          ? ' is-listened'
          : '';
    const labelHtml = isPlaying
      ? `<span class="qf-eq" aria-hidden="true"><i></i><i></i><i></i></span><span>⏸ 暂停本讲</span>`
      : isCurrent
        ? `<span>▶ 继续听本讲（${compactMin}）</span>`
        : isListened
          ? `<span>✓ 重听本工坊（${compactMin}）</span>`
          : `<span>🎧 听本工坊播客（${compactMin}）</span>`;
    return `
      <button
        type="button"
        class="qf-listen-btn qf-ws-listen-btn${stateCls}"
        data-ws-radio-track="${escapeHtml(trackId)}"
        aria-pressed="${isPlaying ? 'true' : 'false'}"
        title="收听「${escapeHtml(ws.shortTitle)}」口语工程播客"
      >
        ${labelHtml}
      </button>
    `;
  }

  function syncWorkshopRadioUi(rState = radioPlayer.getState()) {
    const bannerHost = containerEl.querySelector('[data-ws-radio-banner-host]');
    if (bannerHost) {
      bannerHost.innerHTML = buildWorkshopRadioBannerHtml(rState);
    }
    const btnHost = containerEl.querySelector('[data-ws-radio-btn-host]');
    if (btnHost) {
      const ws = getWorkshopMeta(ui.workshopId);
      btnHost.innerHTML = buildWorkshopListenBtnHtml(ws, rState);
    }
  }

  function buildSelectorHtml() {
    return WORKSHOPS.map((w) => {
      const prog = getWorkshopProgress(progressMap, w.id);
      const doneCnt = prog.passedStages.length;
      const isActive = w.id === ui.workshopId;
      return `
        <button
          type="button"
          class="ws-selector-card${isActive ? ' is-active' : ''}"
          data-ws-select="${escapeHtml(w.id)}"
          aria-pressed="${isActive ? 'true' : 'false'}"
        >
          <div class="ws-selector-top">
            <span class="ws-code-badge">${escapeHtml(w.code)}</span>
            <span class="ws-pass-badge${doneCnt >= 4 ? ' is-done' : ''}">
              ${doneCnt >= 4 ? '✓ 4/4 通关' : `闯关 ${doneCnt}/4`}
            </span>
          </div>
          <div class="ws-selector-title">${escapeHtml(w.title)}</div>
          <div class="ws-selector-sub">${escapeHtml(w.subtitle)}</div>
          <div class="ws-selector-tags">
            ${w.domains.map((d) => `<span class="ws-domain-tag">${escapeHtml(d)}</span>`).join('')}
          </div>
        </button>
      `;
    }).join('');
  }

  function buildCapsuleHtml(ws) {
    if (!ui.capsuleOpen) return '';
    return `
      <div class="ws-capsule-drawer">
        <div class="ws-capsule-grid">
          ${ws.formulaCapsule
            .map(
              (item) => `
            <div class="ws-capsule-item">
              <div class="ws-capsule-lbl">${escapeHtml(item.label)}</div>
              <div class="ws-capsule-math">${renderLatex(item.latex, false)}</div>
              <div class="ws-capsule-note">${escapeHtml(item.note)}</div>
            </div>
          `
            )
            .join('')}
        </div>
      </div>
    `;
  }

  function buildFiveStepsHtml(ws) {
    const isTrain = ui.mode === 'train';
    const collapsed = isTrain && ui.stepsCollapsedInTrain;
    return `
      <section class="ws-steps-section">
        <div class="ws-section-head">
          <div>
            <span class="ws-eyebrow">FIRST-PRINCIPLES 5-STEP ENGINEERING DECOMPOSITION</span>
            <h3 class="ws-section-title">第一性原理五步工程拆解卡</h3>
          </div>
          ${
            isTrain
              ? `<button type="button" class="ws-ghost-btn" data-ws-toggle-steps>
                  ${collapsed ? '展开五步参考解析 ▾' : '折叠解析以防剧透 ▴'}
                </button>`
              : `<span class="ws-mode-hint">🔭 探索态已全量展开</span>`
          }
        </div>
        ${
          collapsed
            ? `<div class="ws-steps-spoiler-tip">训练态默认折叠五步参考拆解，建议先完成上方 4 关实战闯关后再展开对照。</div>`
            : `
          <div class="ws-steps-grid">
            ${ws.fiveSteps
              .map(
                (st) => `
              <article class="ws-step-card">
                <div class="ws-step-head">
                  <span class="ws-step-num">STEP 0${st.step}</span>
                  <span class="ws-step-tag">${escapeHtml(st.tag)}</span>
                </div>
                <h4 class="ws-step-title">${escapeHtml(st.title)}</h4>
                <p class="ws-step-body">${renderInlineMathText(st.summary)}</p>
              </article>
            `
              )
              .join('')}
          </div>
        `
        }
      </section>
    `;
  }

  function buildChallengeSectionHtml(ws) {
    if (ui.mode !== 'train') return '';
    const prog = getCurProgress();
    const maxAccessible = prog.freeUnlocked ? 4 : prog.unlockedStage;
    const activeStage = Math.min(Math.max(1, ui.activeStage), maxAccessible);
    ui.activeStage = activeStage;

    const ch = ws.challenges.find((c) => c.stage === activeStage) || ws.challenges[0];
    const savedRes = prog.results[String(ch.stage)] || null;
    const passedSet = new Set(prog.passedStages);

    const pillsHtml = ws.challenges
      .map((c) => {
        const locked = !prog.freeUnlocked && c.stage > prog.unlockedStage;
        const passed = passedSet.has(c.stage);
        const current = c.stage === activeStage;
        return `
          <button
            type="button"
            class="ws-stage-pill${current ? ' is-current' : ''}${passed ? ' is-passed' : ''}${locked ? ' is-locked' : ''}"
            data-ws-stage="${c.stage}"
            ${locked ? 'disabled' : ''}
          >
            <span class="ws-stage-idx">${passed ? '✓' : locked ? '🔒' : c.stage}</span>
            <span>关 ${c.stage} · ${escapeHtml(c.badge)}</span>
          </button>
        `;
      })
      .join('');

    let bodyHtml = '';
    if (ch.type === 'mcq') {
      const selectedId = ui.draftSelection[ch.stage] ?? savedRes?.answer ?? '';
      bodyHtml = `
        <div class="ws-mcq-list">
          ${ch.options
            .map((opt) => {
              const isSel = selectedId === opt.id;
              let stateCls = '';
              if (savedRes && isSel) {
                stateCls = opt.id === ch.correctId ? ' is-correct' : ' is-wrong';
              } else if (savedRes && savedRes.passed && opt.id === ch.correctId) {
                stateCls = ' is-correct';
              }
              return `
                <button
                  type="button"
                  class="ws-mcq-opt${isSel ? ' is-selected' : ''}${stateCls}"
                  data-ws-mcq-opt="${escapeHtml(opt.id)}"
                >
                  <span class="ws-mcq-key">${escapeHtml(opt.id.toUpperCase())}</span>
                  <span class="ws-mcq-txt">${renderInlineMathText(opt.label)}</span>
                </button>
              `;
            })
            .join('')}
        </div>
        <div class="ws-challenge-actions">
          <button type="button" class="ws-primary-btn" data-ws-submit-stage="${ch.stage}">
            提交判定
          </button>
        </div>
      `;
    } else if (ch.type === 'slider') {
      const val = Number(ui.draftSelection[ch.stage] ?? savedRes?.answer ?? ch.defaultVal);
      const decimals = ch.step < 0.2 ? 2 : 0;
      bodyHtml = `
        <div class="ws-bet-row">
          <span class="ws-bet-sym">${renderLatex(ch.symbol, false)}</span>
          <input
            type="range"
            class="ws-bet-range"
            min="${ch.min}"
            max="${ch.max}"
            step="${ch.step}"
            value="${val}"
            data-ws-bet-range="${ch.stage}"
          />
          <strong class="ws-bet-val tabular-nums" data-ws-bet-val="${ch.stage}">${val.toFixed(decimals)} ${escapeHtml(ch.unit)}</strong>
        </div>
        <div class="ws-challenge-actions">
          <button type="button" class="ws-primary-btn" data-ws-submit-stage="${ch.stage}">
            锁定数量级押注
          </button>
        </div>
      `;
    } else if (ch.type === 'live_tune') {
      const evalNow = evaluateStage4Acceptance(ws.id, ui.activeLab);
      bodyHtml = `
        <div class="ws-live-checklist" data-ws-live-checklist>
          ${evalNow.items
            .map(
              (it) => `
            <div class="ws-check-item ${it.ok ? 'is-ok' : 'is-pending'}">
              <span class="ws-check-ico">${it.ok ? '✓' : '○'}</span>
              <span class="ws-check-lbl">${escapeHtml(it.label)}</span>
              <strong class="ws-check-val tabular-nums">${escapeHtml(it.val)}</strong>
            </div>
          `
            )
            .join('')}
        </div>
        <p class="ws-live-hint">💡 ${escapeHtml(ch.hint)}</p>
        <div class="ws-challenge-actions">
          <button type="button" class="ws-primary-btn" data-ws-submit-stage="${ch.stage}">
            🎯 提交工况验收
          </button>
        </div>
      `;
    }

    const feedbackHtml = savedRes
      ? `
        <div class="ws-feedback-box ${savedRes.passed ? 'is-pass' : 'is-retry'}">
          <div class="ws-feedback-head">
            <strong>${savedRes.passed ? '✓ 判定通过' : '✕ 尚未达标（可修正后重试）'}</strong>
            ${
              savedRes.passed && ch.stage < 4
                ? `<button type="button" class="ws-next-btn" data-ws-goto-stage="${ch.stage + 1}">进入第 ${ch.stage + 1} 关 →</button>`
                : ''
            }
          </div>
          ${savedRes.detail ? `<div class="ws-feedback-detail">${escapeHtml(savedRes.detail)}</div>` : ''}
          <div class="ws-feedback-exp">${renderInlineMathText(ch.explanation)}</div>
        </div>
      `
      : '';

    const radar = getRadarSummary();

    return `
      <section class="ws-challenge-section" data-ws-challenge-section>
        <div class="ws-section-head">
          <div>
            <span class="ws-eyebrow">LOCKSTEP 4-STAGE ENGINEERING CHALLENGE · 锁步实战闯关</span>
            <h3 class="ws-section-title">
              训练模式闯关台
              <span class="ws-radar-mini tabular-nums">六维雷达采样 ${radar.sampleCount} 次 · 综合 ${radar.sampleCount ? radar.overallScore : '--'}</span>
            </h3>
          </div>
          <button type="button" class="ws-ghost-btn" data-ws-free-unlock>
            ${prog.freeUnlocked ? '🔓 已自由解锁全部 4 关' : '🔓 自由解锁全部关卡'}
          </button>
        </div>

        <div class="ws-stage-stepper">${pillsHtml}</div>

        <div class="ws-stage-card">
          <div class="ws-stage-head">
            <span class="ws-stage-tag">${escapeHtml(ch.badge)}</span>
            <h4 class="ws-stage-title">${escapeHtml(ch.title)}</h4>
          </div>
          <div class="ws-stage-prompt">${renderInlineMathText(ch.prompt)}</div>
          ${bodyHtml}
          ${feedbackHtml}
        </div>
      </section>
    `;
  }

  function updateStage4LiveChecklist() {
    if (ui.mode !== 'train' || ui.activeStage !== 4) return;
    const listEl = containerEl.querySelector('[data-ws-live-checklist]');
    if (!listEl) return;
    const evalNow = evaluateStage4Acceptance(ui.workshopId, ui.activeLab);
    listEl.innerHTML = evalNow.items
      .map(
        (it) => `
      <div class="ws-check-item ${it.ok ? 'is-ok' : 'is-pending'}">
        <span class="ws-check-ico">${it.ok ? '✓' : '○'}</span>
        <span class="ws-check-lbl">${escapeHtml(it.label)}</span>
        <strong class="ws-check-val tabular-nums">${escapeHtml(it.val)}</strong>
      </div>
    `
      )
      .join('');
  }

  function renderSubPanelsOnly() {
    const ws = getWorkshopMeta(ui.workshopId);
    const progHost = containerEl.querySelector('[data-ws-progress-host]');
    if (progHost) progHost.innerHTML = buildOverallProgressHtml();

    const selHost = containerEl.querySelector('[data-ws-selector-host]');
    if (selHost) selHost.innerHTML = buildSelectorHtml();

    const capHost = containerEl.querySelector('[data-ws-capsule-host]');
    if (capHost) capHost.innerHTML = buildCapsuleHtml(ws);

    const capBtn = containerEl.querySelector('[data-ws-toggle-capsule]');
    if (capBtn) {
      capBtn.setAttribute('aria-expanded', ui.capsuleOpen ? 'true' : 'false');
      capBtn.textContent = ui.capsuleOpen ? '📐 收起核心物理速查胶囊 ▴' : '📐 核心物理速查胶囊 ▾';
    }

    const modeActionBtn = containerEl.querySelector('[data-ws-mode-switch]');
    if (modeActionBtn) {
      modeActionBtn.textContent =
        ui.mode === 'train' ? '🔭 切换至探索态（自由实验）' : '⚔️ 切换训练态 · 开启 4 关锁步闯关';
    }

    const chHost = containerEl.querySelector('[data-ws-challenge-host]');
    if (chHost) chHost.innerHTML = buildChallengeSectionHtml(ws);

    const stepsHost = containerEl.querySelector('[data-ws-steps-host]');
    if (stepsHost) stepsHost.innerHTML = buildFiveStepsHtml(ws);
  }

  function renderWorkshop() {
    if (ui.disposed) return;
    destroyActiveLab();
    const loadToken = ++ui.labLoadToken;
    const ws = getWorkshopMeta(ui.workshopId);
    const prog = getCurProgress();
    ui.activeStage = prog.freeUnlocked
      ? Math.min(4, Math.max(1, ui.activeStage))
      : Math.min(prog.unlockedStage, Math.max(1, ui.activeStage));
    ui.draftSelection = {};

    const rState = radioPlayer.getState();

    containerEl.innerHTML = `
      <div class="ws-root" data-workshop-id="${escapeHtml(ws.id)}">
        <div class="ws-top-bar">
          <div data-ws-progress-host>${buildOverallProgressHtml()}</div>
          <div data-ws-radio-banner-host>${buildWorkshopRadioBannerHtml(rState)}</div>
          <div class="ws-selector-grid" data-ws-selector-host>${buildSelectorHtml()}</div>
          <div class="ws-capsule-bar">
            <div class="ws-hero-summary">
              <div class="ws-hero-tagline">${escapeHtml(ws.tagline)}</div>
              <div class="ws-hero-formula">${renderLatex(ws.heroFormulaLatex, false)}</div>
            </div>
            <div class="ws-capsule-actions">
              <span data-ws-radio-btn-host>${buildWorkshopListenBtnHtml(ws, rState)}</span>
              <button type="button" class="ws-capsule-toggle" data-ws-toggle-capsule aria-expanded="${ui.capsuleOpen ? 'true' : 'false'}">
                ${ui.capsuleOpen ? '📐 收起核心物理速查胶囊 ▴' : '📐 核心物理速查胶囊 ▾'}
              </button>
            </div>
          </div>
          <div data-ws-capsule-host>${buildCapsuleHtml(ws)}</div>
        </div>

        <div class="ws-sim-host" data-ws-sim-host>
          <div class="ws-sim-loading" aria-busy="true">
            <div class="ws-sim-loading-bar"><div class="ws-sim-loading-fill"></div></div>
            <div class="ws-sim-loading-title">正在按需加载「${escapeHtml(ws.shortTitle)}」多物理场仿真内核…</div>
            <div class="ws-sim-loading-sub">${escapeHtml(ws.code)} · ${escapeHtml(ws.domains.join(' × '))}</div>
          </div>
        </div>

        <div class="ws-bridge-bar">
          <button type="button" class="ws-socratic-btn" data-ws-open-socratic>
            🧠 带当前工程工况进入苏格拉底教练
          </button>
          <button type="button" class="ws-mode-switch-btn" data-ws-mode-switch>
            ${ui.mode === 'train' ? '🔭 切换至探索态（自由实验）' : '⚔️ 切换训练态 · 开启 4 关锁步闯关'}
          </button>
        </div>

        <div data-ws-challenge-host>${buildChallengeSectionHtml(ws)}</div>
        <div data-ws-steps-host>${buildFiveStepsHtml(ws)}</div>

        <footer class="ws-anchors-section">
          <div class="ws-anchors-head">
            <span class="ws-eyebrow">STAR-MAP BIDIRECTIONAL ANCHORS</span>
            <h3 class="ws-anchors-title">底层理论星图锚点（点击直达 40 专题物理星图）</h3>
          </div>
          <div class="ws-anchors-grid">
            ${ws.anchoredTopics
              .map(
                (t) => `
              <button type="button" class="ws-anchor-chip" data-ws-topic="${escapeHtml(t.id)}">
                <span class="ws-anchor-code">${escapeHtml(t.code)}</span>
                <span class="ws-anchor-main">
                  <strong>${escapeHtml(t.title)}</strong>
                  <span>${escapeHtml(t.role)}</span>
                </span>
                <span class="ws-anchor-arrow" aria-hidden="true">↗</span>
              </button>
            `
              )
              .join('')}
          </div>
        </footer>
      </div>
    `;

    const loader = LAB_LOADERS[ws.id] || LAB_LOADERS['ai-chip-cooling'];
    Promise.resolve()
      .then(() => loader())
      .then((mounter) => {
        if (ui.disposed || loadToken !== ui.labLoadToken || ui.workshopId !== ws.id) {
          return;
        }
        if (typeof mounter !== 'function') {
          throw new Error(`工坊 ${ws.code} 仿真模块未导出有效挂载函数`);
        }
        const simHost = containerEl.querySelector('[data-ws-sim-host]');
        if (!simHost) return;
        simHost.innerHTML = '';

        const labHandle = mounter(simHost, {
          onChange: (snap) => {
            if (ui.disposed || loadToken !== ui.labLoadToken) return;
            setLatestSimSnapshot(snap);
            updateStage4LiveChecklist();
          },
          onCounterfactualToggle: (toggleKey, isOn) => {
            if (ui.disposed || loadToken !== ui.labLoadToken) return;
            recordFpEvent({
              domain: 'counterfactual',
              subtype: 'axiom_toggle',
              capabilityDim: 'counterfactual',
              topicId: ws.primaryTopicId,
              pillarId: ws.primaryPillarId,
              labId: `workshop:${ws.id}`,
              questionId: `ws_cf_${ws.id}_${toggleKey}`,
              score: 0.85,
              meta: { workshopId: ws.id, toggleKey, isOn },
            });
            nav?.refreshIndicators?.();
            updateStage4LiveChecklist();
          },
        });

        if (ui.disposed || loadToken !== ui.labLoadToken || ui.workshopId !== ws.id) {
          if (labHandle && typeof labHandle.cleanup === 'function') {
            try {
              labHandle.cleanup();
            } catch {
              // ignore cleanup error
            }
          }
          return;
        }

        ui.activeLab = labHandle;
        if (ui.activeLab && typeof ui.activeLab.getSnapshot === 'function') {
          setLatestSimSnapshot(ui.activeLab.getSnapshot());
        }

        const chHost = containerEl.querySelector('[data-ws-challenge-host]');
        if (chHost) chHost.innerHTML = buildChallengeSectionHtml(ws);
      })
      .catch((err) => {
        if (ui.disposed || loadToken !== ui.labLoadToken || ui.workshopId !== ws.id) {
          return;
        }
        const simHost = containerEl.querySelector('[data-ws-sim-host]');
        if (simHost) {
          simHost.innerHTML = `
            <div class="ws-sim-error" role="alert">
              <div style="font-size:14px;font-weight:700;color:var(--af-crimson);">「${escapeHtml(ws.shortTitle)}」仿真内核加载失败</div>
              <div style="font-size:12px;color:var(--af-ink-2);max-width:48ch;">${escapeHtml(err?.message || '模块加载异常，请重试。')}</div>
              <button type="button" class="ws-ghost-btn" data-ws-retry-lab>↻ 重试加载仿真内核</button>
            </div>
          `;
        }
      });
  }

  function handleSubmitStage(stageNum) {
    const ws = getWorkshopMeta(ui.workshopId);
    const ch = ws.challenges.find((c) => c.stage === stageNum);
    if (!ch) return;

    const prog = getCurProgress();
    let passed = false;
    let score = 0;
    let detail = '';
    let errorMag = null;
    let answerVal = null;

    if (ch.type === 'mcq') {
      const picked = ui.draftSelection[stageNum] ?? prog.results[String(stageNum)]?.answer ?? '';
      if (!picked) {
        nav?.toast?.('请先选择一个选项再提交判定。', 'warn');
        return;
      }
      answerVal = picked;
      passed = picked === ch.correctId;
      score = passed ? 1.0 : 0.2;
      detail = passed
        ? '判断精准！已记录至六维第一性原理能力雷达。'
        : '当前选项存在物理机制偏差，请结合下方解析修正思路。';
    } else if (ch.type === 'slider') {
      const picked = Number(ui.draftSelection[stageNum] ?? prog.results[String(stageNum)]?.answer ?? ch.defaultVal);
      answerVal = picked;
      const err = Math.abs(picked - ch.target);
      errorMag = Number((err / Math.max(1e-6, Math.abs(ch.target))).toFixed(4));
      passed = err <= ch.tolerance;
      score = passed ? 1.0 : Math.max(0.15, Number((1 - err / Math.max(1e-6, ch.target)).toFixed(2)));
      detail = passed
        ? `押注 ${picked} ${ch.unit} 命中目标区间（理论值 ${ch.target} ± ${ch.tolerance} ${ch.unit}）！`
        : `押注 ${picked} ${ch.unit} 偏离理论值 ${ch.target} ${ch.unit}（允许误差 ±${ch.tolerance} ${ch.unit}），请用数量级心算重新估算。`;
    } else if (ch.type === 'live_tune') {
      const ev = evaluateStage4Acceptance(ws.id, ui.activeLab);
      passed = ev.passed;
      score = passed ? 1.0 : Math.max(0.2, Number((ev.passRatio * 0.7).toFixed(2)));
      detail = ev.message;
      answerVal = ui.activeLab ? ui.activeLab.getSnapshot().observed : '';
    }

    // Record to 6-dim First-Principles Capability Radar
    recordFpEvent({
      domain: ch.domain,
      subtype: ch.subtype,
      capabilityDim: ch.dim,
      topicId: ws.primaryTopicId,
      pillarId: ws.primaryPillarId,
      labId: `workshop:${ws.id}`,
      questionId: `ws_${ws.id}_stage_${ch.stage}`,
      score,
      errorMag,
      meta: {
        workshopId: ws.id,
        stage: ch.stage,
        passed,
        answer: answerVal,
      },
    });
    nav?.refreshIndicators?.();

    const nextPassed = passed
      ? [...new Set([...prog.passedStages, ch.stage])]
      : prog.passedStages;
    const nextUnlocked = passed
      ? Math.max(prog.unlockedStage, Math.min(4, ch.stage + 1))
      : prog.unlockedStage;

    commitProgress({
      ...prog,
      unlockedStage: nextUnlocked,
      passedStages: nextPassed,
      results: {
        ...prog.results,
        [String(ch.stage)]: { passed, score, answer: answerVal, detail },
      },
    });

    if (passed) {
      nav?.toast?.(
        ch.stage === 4
          ? `🎉 恭喜通关「${ws.shortTitle}」全部 4 关工程实战验收！`
          : `✓ 第 ${ch.stage} 关通过！已同步点亮六维能力雷达并解锁下一关。`,
        'success'
      );
    }

    renderSubPanelsOnly();
  }

  function handleOpenSocraticCoach() {
    const ws = getWorkshopMeta(ui.workshopId);
    const snap = ui.activeLab ? ui.activeLab.getSnapshot() : null;
    if (snap) {
      setLatestSimSnapshot(snap);
    }

    const metricsSummary = snap?.observed || '实时多物理场工程工况';
    const cfNote =
      snap?.togglesOff?.length > 0
        ? `当前开启了反事实开关（${snap.togglesOff.join(', ')}）`
        : '当前运行于真实多物理场耦合模型';

    const payload = {
      sourceType: 'lab_poe',
      sourceId: ws.id,
      topicId: ws.primaryTopicId,
      pillarId: ws.primaryPillarId,
      forceSocratic: true,
      mode: 'socratic',
      suggestedMode: 'socratic',
      title: `实战工坊 · ${ws.title}`,
      subtitle: `${ws.code} · ${ws.domains.join(' × ')}`,
      formulaLatex: ws.heroFormulaLatex,
      summary: `${ws.tagline} 当前实时工况：${metricsSummary}（${cfNote}）。`,
      firstPrinciples: ws.firstPrinciples,
      simSnapshot: snap,
      prompt: `我正在格物天枢实战工坊调试「${ws.title}」，当前实时工程工况为：${metricsSummary}（${cfNote}）。请不要直接告诉我调参答案，用苏格拉底反问从无量纲数、第一瓶颈与 Pareto 权衡窗口一步步引导我自主推演优化方案。`,
    };

    if (typeof nav.openResearchWithContext === 'function') {
      nav.openResearchWithContext(payload);
    } else if (typeof nav.openInResearch === 'function') {
      nav.openInResearch(payload);
    } else if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('quantaforge:ask-coach', { detail: payload }));
    }
  }

  const onClick = (e) => {
    if (e.target.closest('[data-ws-radio-channel]')) {
      radioPlayer.playChannel('workshops');
      return;
    }

    if (e.target.closest('[data-ws-radio-drawer]')) {
      radioPlayer.openRadioDrawer('workshops');
      return;
    }

    const radioTrackBtn = e.target.closest('[data-ws-radio-track]');
    if (radioTrackBtn) {
      const tid = radioTrackBtn.dataset.wsRadioTrack;
      if (tid) {
        radioPlayer.toggleTrack(tid, { channel: 'workshops' });
      }
      return;
    }

    const selBtn = e.target.closest('[data-ws-select]');
    if (selBtn) {
      const nextId = selBtn.dataset.wsSelect;
      if (nextId && nextId !== ui.workshopId) {
        ui.workshopId = nextId;
        ui.activeStage = 1;
        renderWorkshop();
        if (onWorkshopChange) onWorkshopChange(nextId);
      }
      return;
    }

    if (e.target.closest('[data-ws-retry-lab]')) {
      renderWorkshop();
      return;
    }

    if (e.target.closest('[data-ws-toggle-capsule]')) {
      ui.capsuleOpen = !ui.capsuleOpen;
      renderSubPanelsOnly();
      return;
    }

    if (e.target.closest('[data-ws-toggle-steps]')) {
      ui.stepsCollapsedInTrain = !ui.stepsCollapsedInTrain;
      renderSubPanelsOnly();
      return;
    }

    if (e.target.closest('[data-ws-open-socratic]')) {
      handleOpenSocraticCoach();
      return;
    }

    if (e.target.closest('[data-ws-mode-switch]')) {
      const nextMode = ui.mode === 'train' ? 'explore' : 'train';
      setLearningMode(nextMode, { source: 'workshop-cta' });
      return;
    }

    if (e.target.closest('[data-ws-free-unlock]')) {
      const prog = getCurProgress();
      commitProgress({ ...prog, freeUnlocked: true, unlockedStage: 4 });
      nav?.toast?.('已开启自由解锁：全部 4 关可自由跳转体验。', 'info');
      renderSubPanelsOnly();
      return;
    }

    const stageBtn = e.target.closest('[data-ws-stage]');
    if (stageBtn && !stageBtn.disabled) {
      ui.activeStage = Number(stageBtn.dataset.wsStage) || 1;
      renderSubPanelsOnly();
      return;
    }

    const gotoBtn = e.target.closest('[data-ws-goto-stage]');
    if (gotoBtn) {
      ui.activeStage = Number(gotoBtn.dataset.wsGotoStage) || 1;
      renderSubPanelsOnly();
      return;
    }

    const mcqBtn = e.target.closest('[data-ws-mcq-opt]');
    if (mcqBtn) {
      ui.draftSelection[ui.activeStage] = mcqBtn.dataset.wsMcqOpt;
      containerEl.querySelectorAll('[data-ws-mcq-opt]').forEach((b) => {
        b.classList.toggle('is-selected', b === mcqBtn);
      });
      return;
    }

    const submitBtn = e.target.closest('[data-ws-submit-stage]');
    if (submitBtn) {
      handleSubmitStage(Number(submitBtn.dataset.wsSubmitStage));
      return;
    }

    const topicBtn = e.target.closest('[data-ws-topic]');
    if (topicBtn) {
      const topicId = topicBtn.dataset.wsTopic;
      if (topicId && typeof nav.openTopic === 'function') {
        nav.openTopic(topicId);
      }
    }
  };

  const onInput = (e) => {
    const betRange = e.target.closest('[data-ws-bet-range]');
    if (betRange) {
      const stageNum = Number(betRange.dataset.wsBetRange);
      const val = Number(betRange.value);
      ui.draftSelection[stageNum] = val;
      const ws = getWorkshopMeta(ui.workshopId);
      const ch = ws.challenges.find((c) => c.stage === stageNum);
      const valEl = containerEl.querySelector(`[data-ws-bet-val="${stageNum}"]`);
      if (valEl && ch) {
        const decimals = ch.step < 0.2 ? 2 : 0;
        valEl.textContent = `${val.toFixed(decimals)} ${ch.unit}`;
      }
    }
  };

  containerEl.addEventListener('click', onClick);
  containerEl.addEventListener('input', onInput);

  const unsubMode = onLearningModeChange((nextMode) => {
    if (ui.disposed) return;
    ui.mode = nextMode;
    renderSubPanelsOnly();
  });

  const unsubRadio = radioPlayer.subscribe((rState, reason) => {
    if (ui.disposed || reason === 'time') return;
    syncWorkshopRadioUi(rState);
  });

  renderWorkshop();

  return function cleanup() {
    ui.disposed = true;
    destroyActiveLab();
    unsubMode();
    unsubRadio();
    containerEl.removeEventListener('click', onClick);
    containerEl.removeEventListener('input', onInput);
  };
}
