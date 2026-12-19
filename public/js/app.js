// 格物天枢 · QuantaForge — 主控应用入口 (全站路由 / 主题切换 / 双滑出抽屉 / 实时 KPI / SSO+AI 与跨页联动)
import { PILLARS, TOPICS } from './data/curriculum-data.js';
import { renderLatex } from './math-render.js';
import {
  handleSsoCallback,
  startSsoLogin,
  logoutSso,
  getCustomAiConfig,
  saveCustomAiConfig,
  clearCustomAiConfig,
  getAiChannelState,
  getAiModelPrefs,
  saveAiModelPrefs,
  fetchCustomApiModels,
  getPlatformModelCatalog,
  getPlatformModelCatalogMeta,
  fetchPlatformModelCatalog,
  probeBackendHealth,
  buildCongjianUrl,
  trackEvent,
} from './sso-ai.js';
import { store } from './store.js';
import {
  mountStudyModeToggle,
  getLearningMode,
  setLearningMode,
  LEARNING_MODE_EVENT,
} from './core/study-mode.js';
import {
  getRadarSummary,
  fetchCloudRadar,
  renderRadarSvg,
  onFpEventRecorded,
} from './core/fp-telemetry.js';
import { mountHeroSandbox } from './sandbox.js';
import { radioPlayer, RADIO_TRACKS } from './core/radio-player.js';
import { initCurriculumView } from './view-curriculum.js';
import { initHistoryView, initCasesView } from './view-history-cases.js';
import { initDojoView } from './view-dojo.js';
import { initResearchView } from './view-research.js';

const THEME_KEY = 'quantaforge_theme_v1';
const VALID_VIEWS = ['lobby', 'curriculum', 'history', 'cases', 'dojo', 'research'];

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

const pillarMap = new Map(PILLARS.map((p) => [p.id, p]));

const appState = {
  activeView: 'lobby',
  openDrawer: null, // 'formulas' | 'account' | null
  formulaQuery: '',
  backendHealth: { ok: false, checked: false, version: '', stats: null },
  cloudRadar: null,
  modeToggleCleanup: null,
  heroSandboxCleanup: null,
  views: {},
};

// ==================== GLOBAL TOAST ====================

function toast(msg, type = 'info') {
  const host = document.getElementById('toast-container');
  if (!host || !msg) return;
  const el = document.createElement('div');
  const normType = type === 'warning' ? 'warn' : type;
  el.className = `af-toast ${normType}`;
  const icon =
    normType === 'success' ? '✓' : normType === 'error' ? '✕' : normType === 'warn' ? '⚠' : 'ℹ';
  el.innerHTML = `<span aria-hidden="true">${icon}</span><span>${escapeHtml(msg)}</span>`;
  el.addEventListener('click', () => el.remove());
  host.appendChild(el);
  setTimeout(() => {
    if (el.parentNode) el.remove();
  }, 3600);
}

// ==================== DUAL THEME SWITCHING ====================

function applyTheme(nextTheme, { persist = true, notifyCanvas = true } = {}) {
  const theme = nextTheme === 'dark' ? 'dark' : 'light';
  document.documentElement.dataset.theme = theme;
  if (persist) {
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch {
      // ignore storage errors
    }
  }
  const btn = document.getElementById('btn-theme-toggle');
  if (btn) {
    btn.title = theme === 'dark' ? '切换至浅色 · 暖纸编辑部主题' : '切换至深色 · 黑曜石工艺主题';
    btn.setAttribute('aria-pressed', String(theme === 'dark'));
  }
  if (notifyCanvas) {
    window.dispatchEvent(new CustomEvent('quantaforge:themechange', { detail: { theme } }));
  }
}

function initThemeController() {
  const current = document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light';
  applyTheme(current, { persist: false, notifyCanvas: false });

  const btn = document.getElementById('btn-theme-toggle');
  if (btn) {
    btn.addEventListener('click', () => {
      const cur = document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light';
      const next = cur === 'dark' ? 'light' : 'dark';
      applyTheme(next, { persist: true, notifyCanvas: true });
      trackEvent('theme_toggle', 'topbar', next);
    });
  }
}

// ==================== GLOBAL KPI & TOPBAR INDICATORS ====================

function refreshGlobalIndicators() {
  const st = store.getState() || {};
  const masteredMap = st.masteredTopics || {};
  const masteredCount = Object.values(masteredMap).filter((v) => v?.level === 'mastered').length;
  const mistakes = typeof store.getMistakes === 'function' ? store.getMistakes() : [];
  const notes = Array.isArray(st.notes) ? st.notes : [];
  const dueInfo = typeof store.getDueReviews === 'function' ? store.getDueReviews() : { dueCount: 0 };
  const dueCount = Number(dueInfo?.dueCount ?? (Array.isArray(dueInfo?.dueTopics) ? dueInfo.dueTopics.length : 0));

  // Lobby 4-column KPI numbers
  const elMastered = document.getElementById('kpi-mastered-topics');
  if (elMastered) elMastered.textContent = String(masteredCount);

  const elMistakes = document.getElementById('kpi-mistakes-count');
  if (elMistakes) elMistakes.textContent = String(mistakes.length);

  const elNotes = document.getElementById('kpi-notes-count');
  if (elNotes) elNotes.textContent = String(notes.length);

  const elDue = document.getElementById('kpi-due-count');
  if (elDue) elDue.textContent = String(dueCount);

  // Topbar Dojo mistake badge
  const badgeEl = document.getElementById('nav-dojo-badge');
  if (badgeEl) {
    badgeEl.textContent = String(mistakes.length);
    badgeEl.hidden = mistakes.length === 0;
  }

  // Topbar AI readiness dot & account button label
  const ch = getAiChannelState();
  const aiDot = document.getElementById('nav-ai-dot');
  if (aiDot) {
    aiDot.classList.toggle('ready', Boolean(ch.ready));
    aiDot.dataset.ready = String(Boolean(ch.ready));
    aiDot.title = ch.label || 'AI 通道状态';
  }

  const accLabel = document.getElementById('account-btn-label');
  if (accLabel) {
    if (ch.channel === 'sso') {
      accLabel.textContent = ch.auth?.displayName || '从简已登录';
    } else if (ch.channel === 'custom') {
      accLabel.textContent = '兼容接口';
    } else {
      accLabel.textContent = '账号 / 模型';
    }
  }

  if (appState.openDrawer === 'formulas') {
    renderFormulasDrawer();
  }
  renderLobbyRadar();
}

// ==================== 6-DIM FIRST-PRINCIPLES CAPABILITY RADAR ====================

function getEffectiveRadar() {
  const srsMetrics = typeof store.getSrsMetrics === 'function' ? store.getSrsMetrics() : null;
  const localRadar = getRadarSummary(srsMetrics);
  if (appState.cloudRadar && Number(appState.cloudRadar.sampleCount || 0) > Number(localRadar.sampleCount || 0)) {
    return {
      ...localRadar,
      ...appState.cloudRadar,
      scores: {
        ...appState.cloudRadar.scores,
        retention: Math.max(
          Number(appState.cloudRadar.scores?.retention || 0),
          Number(localRadar.scores?.retention || 0)
        ),
      },
    };
  }
  return localRadar;
}

function renderLobbyRadar() {
  const host = document.getElementById('lobby-radar-host');
  if (!host) return;

  const radar = getEffectiveRadar();
  const isEmpty = Number(radar.sampleCount || 0) === 0;
  const weakDimObj = radar.dims.find((d) => d.id === radar.weakestDim) || radar.dims[0];
  const rec = radar.recommendedFilter || {};
  const modeLabel = getLearningMode() === 'train' ? '⚔️ 训练模式已开启' : '🔭 探索模式';

  host.innerHTML = `
    <div class="fp-radar-card">
      <div class="fp-card-head">
        <div>
          <span class="af-wb-label">FIRST-PRINCIPLES CAPABILITY RADAR · 六维物理直觉雷达</span>
          <h2 class="fp-card-title" style="margin-top:3px;font-size:16px;">
            第一性原理能力画像
            <span class="af-badge af-badge-mono tabular-nums" style="margin-left:6px;vertical-align:middle;">
              ${isEmpty ? '待采样' : `综合 ${radar.overallScore} / 100 · ${radar.sampleCount} 次采样`}
            </span>
          </h2>
        </div>
        <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
          <span class="fp-tier-badge">${modeLabel}</span>
          ${
            radar.trend14d?.eventsLast14d > 0
              ? `<span class="af-badge af-badge-emerald af-badge-mono">近14天 +${radar.trend14d.eventsLast14d} 次实验</span>`
              : ''
          }
        </div>
      </div>

      <div class="fp-radar-layout">
        <div class="fp-radar-svg-wrap">
          ${renderRadarSvg(radar, { size: 256 })}
        </div>

        <div style="display:flex;flex-direction:column;gap:10px;min-width:0;">
          <div class="fp-radar-legend">
            ${radar.dims
              .map((d) => {
                const isWeak = !isEmpty && d.id === radar.weakestDim;
                return `
                  <div class="fp-radar-dim-item${isWeak ? ' is-weak' : ''}">
                    <div class="fp-radar-dim-top">
                      <span>${escapeHtml(d.label)}${isWeak ? ' · 薄弱' : ''}</span>
                      <span class="fp-radar-dim-score">${isEmpty && d.count === 0 ? '--' : `${d.score}`}</span>
                    </div>
                    <div class="fp-radar-dim-desc">${escapeHtml(d.desc)}</div>
                  </div>
                `;
              })
              .join('')}
          </div>

          <div class="fp-radar-weak-cta">
            <div style="min-width:0;">
              <strong style="color:var(--af-ink);">
                ${
                  isEmpty
                    ? '🧭 尚未采集第一性原理训练样本'
                    : `⚡ 最弱物理直觉维度：${escapeHtml(weakDimObj?.label || radar.weakestDim)}（${weakDimObj?.score ?? 0} 分）`
                }
              </strong>
              <div style="color:var(--af-ink-2);margin-top:2px;">
                ${escapeHtml(rec.actionText || '进入第一性原理推演道场，按薄弱维度生成靶向训练队列')}
              </div>
            </div>
            <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;flex-shrink:0;">
              <button type="button" class="af-btn af-btn-primary af-btn-sm" data-radar-action="targeted-train" data-target-dim="${escapeHtml(radar.weakestDim || 'scaling')}">
                🎯 一键靶向训练
              </button>
              <button type="button" class="af-btn af-btn-secondary af-btn-sm" data-radar-action="open-socratic">
                🧠 苏格拉底教练
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;
}

// ==================== DRAWER 1: FORMULAS & PROGRESS ====================

function renderFormulasDrawer() {
  const summaryHost = document.getElementById('drawer-progress-summary');
  const listHost = document.getElementById('formula-list-host');
  if (!summaryHost || !listHost) return;

  const masteredMap = store.getState()?.masteredTopics || {};
  let masteredCount = 0;
  let learningCount = 0;
  for (const t of TOPICS) {
    const lv = masteredMap[t.id]?.level;
    if (lv === 'mastered') masteredCount += 1;
    else if (lv === 'learning') learningCount += 1;
  }
  const pct = TOPICS.length > 0 ? Math.round((masteredCount / TOPICS.length) * 100) : 0;
  const radar = getEffectiveRadar();
  const weakObj = radar.dims.find((d) => d.id === radar.weakestDim);

  summaryHost.innerHTML = `
    <div class="af-progress-card">
      <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
        <strong style="font-size:13.5px;color:var(--af-ink);">全站 ${TOPICS.length} 物理专题掌握进度</strong>
        <span class="af-badge af-badge-emerald af-badge-mono tabular-nums">${masteredCount} / ${TOPICS.length} (${pct}%)</span>
      </div>
      <div class="af-pillar-bar-track" style="height:8px;">
        <div class="af-pillar-bar-fill" style="width:${pct}%;background:var(--af-emerald);"></div>
      </div>
      <div style="display:flex;align-items:center;justify-content:space-between;font-size:12px;color:var(--af-ink-2);flex-wrap:wrap;gap:6px;">
        <span>已掌握 ${masteredCount} · 精读中 ${learningCount} · 未开启 ${Math.max(0, TOPICS.length - masteredCount - learningCount)}</span>
        <span class="af-badge af-badge-accent af-badge-mono">6 维雷达 ${radar.sampleCount > 0 ? `${radar.overallScore} 分 · 弱项 ${weakObj?.shortLabel || ''}` : '待点亮'}</span>
      </div>
    </div>
  `;

  const q = appState.formulaQuery.trim().toLowerCase();
  const filtered = q
    ? TOPICS.filter((t) => {
        const pillar = pillarMap.get(t.pillarId);
        return (
          String(t.title || '').toLowerCase().includes(q) ||
          String(t.code || '').toLowerCase().includes(q) ||
          String(t.subtitle || '').toLowerCase().includes(q) ||
          String(t.formulaLatex || '').toLowerCase().includes(q) ||
          String(pillar?.name || '').toLowerCase().includes(q) ||
          String(pillar?.shortName || '').toLowerCase().includes(q)
        );
      })
    : TOPICS;

  if (filtered.length === 0) {
    listHost.innerHTML = `<div class="af-empty" style="padding:20px;">未检索到匹配的物理专题方程，请更换关键词。</div>`;
    return;
  }

  listHost.innerHTML = filtered
    .map((t) => {
      const pillar = pillarMap.get(t.pillarId);
      const st = masteredMap[t.id]?.level || 'none';
      const stBadge =
        st === 'mastered'
          ? '<span class="af-badge af-badge-emerald">已掌握</span>'
          : st === 'learning'
            ? '<span class="af-badge af-badge-amber">精读中</span>'
            : '<span class="af-badge">未开启</span>';

      return `
        <article class="af-formula-item" data-formula-jump="${escapeHtml(t.id)}">
          <div class="af-formula-item-head">
            <span style="display:inline-flex;align-items:center;gap:6px;min-width:0;">
              <span class="af-dot" style="background:${escapeHtml(pillar?.color || 'var(--af-accent)')}"></span>
              <span class="af-badge af-badge-mono" style="padding:1px 6px;font-size:11px;">${escapeHtml(t.code)}</span>
              <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${escapeHtml(t.title)}</span>
            </span>
            ${stBadge}
          </div>
          <div class="af-formula-box af-formula-box-sm" style="text-align:center;">
            ${renderLatex(t.formulaLatex, true)}
          </div>
        </article>
      `;
    })
    .join('');
}

// ==================== DRAWER 2: ACCOUNT & MODEL INTERFACE ====================

function buildAccountSsoModelOptionsHtml(catalog, selectedId, extraSsoModels) {
  const defaultItem = catalog.find((p) => p.id === '') || {
    id: '',
    label: '平台默认（自动路由）',
    desc: '由从简平台自动分配',
    family: '自动路由',
    costX: null,
  };
  let html = `
    <optgroup label="从简平台（自动路由）">
      <option value="" ${selectedId === '' ? 'selected' : ''}>${escapeHtml(defaultItem.label)}${defaultItem.desc ? ` · ${escapeHtml(defaultItem.desc)}` : ''}</option>
    </optgroup>
  `;

  const familyOrder = ['DeepSeek', 'GPT', 'Gemini', 'Kimi', '其他'];
  const buckets = new Map();
  for (const p of catalog) {
    if (!p || !p.id) continue;
    const fam = familyOrder.includes(p.family) ? p.family : '其他';
    if (!buckets.has(fam)) buckets.set(fam, []);
    buckets.get(fam).push(p);
  }

  for (const fam of familyOrder) {
    const items = buckets.get(fam);
    if (!items || items.length === 0) continue;
    const opts = items
      .map((p) => {
        const costTag = typeof p.costX === 'number' && Number.isFinite(p.costX) ? ` · x${p.costX}` : '';
        return `<option value="${escapeHtml(p.id)}" ${selectedId === p.id ? 'selected' : ''}>${escapeHtml(`${p.label}${costTag}`)}</option>`;
      })
      .join('');
    html += `<optgroup label="${escapeHtml(fam)}">${opts}</optgroup>`;
  }

  const extraOpts = (extraSsoModels || [])
    .map(
      (id) =>
        `<option value="${escapeHtml(id)}" ${selectedId === id ? 'selected' : ''}>${escapeHtml(id)} (自定义)</option>`
    )
    .join('');
  html += `<optgroup label="自定义模型">${extraOpts}<option value="__custom_input__">✏️ 自定义模型 ID…</option></optgroup>`;

  return html;
}

function renderAccountDrawer() {
  const host = document.getElementById('account-drawer-body');
  if (!host) return;

  const ch = getAiChannelState();
  const auth = ch.auth;
  const custom = ch.custom || getCustomAiConfig();
  const prefs = ch.prefs || getAiModelPrefs();
  const health = appState.backendHealth;
  const congjianUrl = buildCongjianUrl('account_drawer');

  const catalog = getPlatformModelCatalog();
  const catalogMeta = getPlatformModelCatalogMeta();
  const ssoPresetIds = new Set(catalog.map((p) => p.id));
  const extraSsoModels = (prefs.ssoCustomModels || []).filter((id) => id && !ssoPresetIds.has(id));
  if (prefs.ssoModel && !ssoPresetIds.has(prefs.ssoModel) && !extraSsoModels.includes(prefs.ssoModel)) {
    extraSsoModels.unshift(prefs.ssoModel);
  }
  const fetchedCustomModels = Array.isArray(prefs.customModels) ? prefs.customModels : [];
  const ssoOptionsHtml = buildAccountSsoModelOptionsHtml(catalog, prefs.ssoModel || '', extraSsoModels);
  const catalogSourceLabel =
    catalogMeta.source === 'live'
      ? 'live'
      : catalogMeta.source === 'cache'
        ? 'cache'
        : 'fallback';

  host.innerHTML = `
    <div style="display:flex;flex-direction:column;gap:16px;">
      <!-- Channel Status Overview -->
      <section class="af-account-card">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">
          <span class="af-wb-label">ACTIVE AI CHANNEL · 当前模型通道</span>
          <span class="af-status-pill ${ch.ready ? 'ready' : 'warn'}">
            <span class="af-dot" style="background:${ch.ready ? 'var(--af-emerald)' : 'var(--af-amber)'};"></span>
            ${escapeHtml(ch.label)}
          </span>
        </div>

        <div style="font-size:13px;color:var(--af-ink-2);line-height:1.6;">
          ${
            ch.channel === 'sso'
              ? `当前使用从简账号 <strong style="color:var(--af-ink);">${escapeHtml(auth.displayName)}</strong> 授权的平台模型通道（当前模型：<code style="font-family:var(--af-font-mono);">${escapeHtml(ch.activeModel || '平台默认')}</code>）。`
              : ch.channel === 'custom'
                ? `当前已激活自定义兼容接口（<code style="font-family:var(--af-font-mono);">${escapeHtml(custom.model || 'custom')}</code>）${auth.loggedIn ? '，可随时切回从简平台模型通道' : '，亦可随时登录从简账号启用平台统一模型'}。`
                : '登录从简统一账号即可零配置使用流式 AI 物理科研台；如在离线或本地节点，也可直接填入任意 OpenAI 兼容 API。'
          }
        </div>

        ${
          auth.loggedIn && custom.configured
            ? `
          <div style="display:flex;flex-direction:column;gap:6px;padding:9px 11px;border-radius:9px;background:var(--af-surface-2);border:1px solid var(--af-border);">
            <span style="font-size:11.5px;font-weight:700;color:var(--af-ink-2);">双通道优先切换</span>
            <div style="display:flex;align-items:center;flex-wrap:wrap;gap:6px;">
              <button type="button" class="af-btn ${ch.channel === 'sso' ? 'af-btn-primary' : 'af-btn-secondary'} af-btn-xs" data-acc-action="set-channel" data-channel="sso">
                ${ch.channel === 'sso' ? '✓ ' : ''}从简平台
              </button>
              <button type="button" class="af-btn ${ch.channel === 'custom' ? 'af-btn-primary' : 'af-btn-secondary'} af-btn-xs" data-acc-action="set-channel" data-channel="custom">
                ${ch.channel === 'custom' ? '✓ ' : ''}自定义兼容接口
              </button>
            </div>
          </div>
        `
            : ''
        }

        <div class="af-form-group" style="margin-top:2px;">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">
            <label class="af-form-label" for="af-sso-model-select" style="margin:0;">从简平台指定模型（留空 = 平台默认）</label>
            <button type="button" class="af-btn af-btn-ghost af-btn-xs" data-acc-action="sync-platform-models" title="从从简主站同步最新平台模型目录">
              🔄 同步主站模型
            </button>
          </div>
          <select id="af-sso-model-select" class="af-model-select" style="width:100%;" data-acc-sso-model-select>
            ${ssoOptionsHtml}
          </select>
          <div class="af-form-hint tabular-nums" style="margin:2px 0 0;display:flex;align-items:center;justify-content:space-between;gap:6px;flex-wrap:wrap;" data-acc-catalog-status>
            <span>已同步 ${catalogMeta.count} 款主站模型 · 来源：<code style="font-family:var(--af-font-mono);">${escapeHtml(catalogSourceLabel)}</code></span>
          </div>
          <div class="af-model-custom-row" style="margin-top:4px;">
            <input
              type="text"
              class="af-input"
              placeholder="手动输入模型 ID，留空则恢复平台默认"
              value="${escapeHtml(prefs.ssoModel || '')}"
              data-acc-sso-model-input
              autocomplete="off"
            />
            <button type="button" class="af-btn af-btn-secondary af-btn-xs" data-acc-action="save-sso-model">保存</button>
          </div>
        </div>

        <div style="display:flex;align-items:center;flex-wrap:wrap;gap:8px;">
          ${
            auth.loggedIn
              ? `<button type="button" class="af-btn af-btn-danger af-btn-sm" data-acc-action="sso-logout">退出从简账号</button>`
              : `<button type="button" class="af-btn af-btn-primary af-btn-sm" data-acc-action="sso-login">🔑 登录从简账号 (SSO)</button>`
          }
          <a class="af-btn af-btn-secondary af-btn-sm" href="${escapeHtml(congjianUrl)}" target="_blank" rel="noopener noreferrer">
            前往从简主站 ↗
          </a>
        </div>
      </section>

      <!-- OpenAI-Compatible Fallback Config -->
      <section class="af-account-card">
        <div>
          <span class="af-wb-label">COMPATIBLE API FALLBACK · 备选兼容接口</span>
          <p class="af-form-hint" style="margin:4px 0 0;">
            配置仅保存在当前浏览器 <code style="font-family:var(--af-font-mono);">localStorage</code>，绝不上传至任何第三方服务器。
          </p>
        </div>

        <form id="af-custom-ai-form" style="display:flex;flex-direction:column;gap:10px;">
          <div class="af-form-group">
            <label class="af-form-label" for="af-ai-baseurl">API Base URL</label>
            <input id="af-ai-baseurl" name="baseUrl" class="af-input" type="url"
              placeholder="例如：https://api.openai.com/v1 或从简兼容地址"
              value="${escapeHtml(custom.baseUrl || '')}" autocomplete="off" />
          </div>

          <div class="af-form-group">
            <label class="af-form-label" for="af-ai-key">API Key</label>
            <input id="af-ai-key" name="apiKey" class="af-input" type="password"
              placeholder="sk-..." value="${escapeHtml(custom.apiKey || '')}" autocomplete="off" />
          </div>

          <div class="af-form-group">
            <label class="af-form-label" for="af-ai-model">模型名称 (Model)</label>
            <input id="af-ai-model" name="model" class="af-input" type="text"
              placeholder="例如：gpt-4o-mini / claude-sonnet-4-5 / deepseek-reasoner"
              value="${escapeHtml(custom.model || '')}" autocomplete="off" />
          </div>

          <div style="display:flex;align-items:center;flex-wrap:wrap;gap:8px;margin-top:2px;">
            <button type="submit" class="af-btn af-btn-ink af-btn-sm">保存兼容接口配置</button>
            <button type="button" class="af-btn af-btn-secondary af-btn-sm" data-acc-action="fetch-custom-models">
              🔄 拉取可用模型列表
            </button>
            <button type="button" class="af-btn af-btn-ghost af-btn-sm" data-acc-action="clear-custom-ai" ${!custom.configured ? 'disabled' : ''}>
              清空配置
            </button>
          </div>
        </form>

        ${
          fetchedCustomModels.length > 0
            ? `
          <div style="display:flex;flex-direction:column;gap:6px;margin-top:4px;">
            <span class="af-form-hint" style="margin:0;">已拉取 ${fetchedCustomModels.length} 个可用模型（点击即填充并选中）：</span>
            <div style="display:flex;flex-wrap:wrap;gap:5px;max-height:140px;overflow-y:auto;padding:2px 0;">
              ${fetchedCustomModels
                .slice(0, 40)
                .map(
                  (id) => `
                <button type="button" class="af-chip ${custom.model === id ? 'active' : ''}" style="font-size:11.5px;padding:3px 8px;" data-acc-pick-custom-model="${escapeHtml(id)}">
                  ${escapeHtml(id)}
                </button>
              `
                )
                .join('')}
            </div>
          </div>
        `
            : ''
        }
      </section>

      <!-- Cloud SQLite Backend Health & Data Backup -->
      <section class="af-account-card">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">
          <span class="af-wb-label">SQLITE CLOUD SYNC · 后端与数据备份</span>
          <span class="af-badge ${health.ok ? 'af-badge-emerald' : 'af-badge-amber'}">
            ${health.ok ? `SQLite 在线 · v${escapeHtml(health.version || '1.0')}` : health.checked ? '本地离线模式' : '正在探活…'}
          </span>
        </div>

        ${
          health.ok && health.stats
            ? `
          <div class="tabular-nums" style="font-size:12px;color:var(--af-ink-2);display:flex;gap:12px;flex-wrap:wrap;">
            <span>云端档案：${Number(health.stats.users || 0)}</span>
            <span>科研笔记：${Number(health.stats.notes || 0)}</span>
            <span>AI 推演次：${Number(health.stats.aiCalls || 0)}</span>
          </div>
        `
            : `<p class="af-form-hint" style="margin:0;">学习进度、错题熔炉、SRS 曲线与科研笔记默认秒级写入本地，在线时自动静默同步至 SQLite。</p>`
        }

        <div style="display:flex;align-items:center;flex-wrap:wrap;gap:8px;">
          <button type="button" class="af-btn af-btn-secondary af-btn-xs" data-acc-action="sync-cloud">☁️ 立即云端同步</button>
          <button type="button" class="af-btn af-btn-secondary af-btn-xs" data-acc-action="export-backup">⬇️ 导出 JSON 备份</button>
          <label class="af-btn af-btn-secondary af-btn-xs" style="cursor:pointer;">
            ⬆️ 导入 JSON 备份
            <input type="file" accept="application/json,.json" data-acc-import-file style="display:none;" />
          </label>
        </div>
      </section>
    </div>
  `;
}

// ==================== DRAWER LIFECYCLE ====================

function closeDrawers() {
  const backdrop = document.getElementById('drawer-backdrop');
  const dFormulas = document.getElementById('drawer-formulas');
  const dAccount = document.getElementById('drawer-account');
  const dRadio = document.getElementById('drawer-radio');

  if (backdrop) {
    backdrop.classList.remove('open');
    backdrop.dataset.open = 'false';
    backdrop.setAttribute('aria-hidden', 'true');
  }
  for (const el of [dFormulas, dAccount, dRadio]) {
    if (el) {
      el.classList.remove('open');
      el.setAttribute('aria-hidden', 'true');
    }
  }
  document.body.classList.remove('af-drawer-lock');
  appState.openDrawer = null;
}

function openDrawer(drawerName) {
  closeDrawers();
  const backdrop = document.getElementById('drawer-backdrop');
  const target =
    drawerName === 'formulas'
      ? document.getElementById('drawer-formulas')
      : drawerName === 'account'
        ? document.getElementById('drawer-account')
        : drawerName === 'radio'
          ? document.getElementById('drawer-radio')
          : null;

  if (!target) return;

  appState.openDrawer = drawerName;
  if (drawerName === 'formulas') {
    renderFormulasDrawer();
  } else if (drawerName === 'radio') {
    radioPlayer.renderDrawer();
  } else if (drawerName === 'account') {
    renderAccountDrawer();
    if (!getPlatformModelCatalogMeta().syncedInSession) {
      fetchPlatformModelCatalog()
        .then(() => {
          if (appState.openDrawer === 'account') {
            renderAccountDrawer();
          }
          window.dispatchEvent(new CustomEvent('quantaforge:authchange'));
        })
        .catch(() => {});
    }
  }

  if (backdrop) {
    backdrop.classList.add('open');
    backdrop.dataset.open = 'true';
    backdrop.setAttribute('aria-hidden', 'false');
  }
  target.classList.add('open');
  target.setAttribute('aria-hidden', 'false');
  document.body.classList.add('af-drawer-lock');
}

// ==================== ROUTING & CROSS-PAGE NAVIGATION ====================

function switchView(viewName, params = {}, { syncHash = true, skipRender = false } = {}) {
  const target = VALID_VIEWS.includes(viewName) ? viewName : 'lobby';
  appState.activeView = target;

  // Toggle <main class="view">
  for (const v of VALID_VIEWS) {
    const el = document.getElementById(`view-${v}`);
    if (el) {
      el.classList.toggle('active', v === target);
    }
  }

  // Toggle topbar nav buttons
  document.querySelectorAll('button.nav-btn[data-view]').forEach((btn) => {
    const active = btn.dataset.view === target;
    btn.classList.toggle('active', active);
    btn.setAttribute('aria-current', active ? 'page' : 'false');
  });

  // Sync URL hash cleanly
  if (syncHash) {
    const desiredHash = `#${target}`;
    if (location.hash !== desiredHash) {
      try {
        history.replaceState(null, '', desiredHash);
      } catch {
        location.hash = desiredHash;
      }
    }
  }

  // Mount Hero sandbox if returning to lobby and not yet mounted
  if (target === 'lobby') {
    if (!appState.heroSandboxCleanup) {
      const sandboxHost = document.getElementById('hero-sandbox-host');
      if (sandboxHost) {
        appState.heroSandboxCleanup = mountHeroSandbox(sandboxHost);
      }
    }
    renderLobbyRadar();
  }

  // Render target sub-view
  if (!skipRender) {
    const ctrl = appState.views[target];
    if (ctrl && typeof ctrl.render === 'function') {
      ctrl.render(params);
    }
  }

  window.scrollTo({ top: 0, behavior: 'auto' });
  trackEvent('view_switch', 'nav', target);
}

const nav = {
  gotoView(viewName, opts = {}) {
    switchView(viewName, opts);
  },
  navigate(view, params = {}) {
    switchView(view, params);
  },
  openTopic(topicId) {
    switchView('curriculum');
    if (appState.views.curriculum && typeof appState.views.curriculum.selectTopic === 'function') {
      appState.views.curriculum.selectTopic(topicId);
    }
  },
  openMilestone(milestoneId) {
    switchView('history');
    if (appState.views.history && typeof appState.views.history.selectMilestone === 'function') {
      appState.views.history.selectMilestone(milestoneId);
    }
  },
  openCase(caseId) {
    switchView('cases', { subtab: 'cases' });
    if (appState.views.cases && typeof appState.views.cases.selectCase === 'function') {
      appState.views.cases.selectCase(caseId);
    }
  },
  openWorkshop(workshopId = '') {
    const wid = String(workshopId || '').trim();
    const targetHash = wid ? `#cases/workshop/${encodeURIComponent(wid)}` : '#cases/workshop';
    switchView('cases', {}, { syncHash: false, skipRender: true });
    if (location.hash !== targetHash) {
      try {
        history.replaceState(null, '', targetHash);
      } catch {
        location.hash = targetHash;
      }
    }
    if (appState.views.cases && typeof appState.views.cases.openWorkshop === 'function') {
      appState.views.cases.openWorkshop(wid);
    }
  },
  openDojoForTopic(topicId) {
    switchView('dojo');
    const dojoCtrl = appState.views.dojo;
    if (dojoCtrl) {
      if (typeof dojoCtrl.openTopicPractice === 'function') {
        dojoCtrl.openTopicPractice(topicId);
      } else if (typeof dojoCtrl.startTopicPractice === 'function') {
        dojoCtrl.startTopicPractice(topicId);
      }
    }
  },
  openTargetedDojo(opts = {}) {
    if (getLearningMode() !== 'train') {
      setLearningMode('train', { source: 'radar-cta' });
    }
    switchView('dojo');
    const dojoCtrl = appState.views.dojo;
    const radar = opts?.radar || getEffectiveRadar();
    const targetDim = opts?.targetDim || radar?.weakestDim || 'scaling';
    if (dojoCtrl && typeof dojoCtrl.startTargetedQueue === 'function') {
      dojoCtrl.startTargetedQueue({ radar, targetDim });
    }
  },
  startTopicDojo(topicId) {
    nav.openDojoForTopic(topicId);
  },
  openResearchWithContext(payload = {}) {
    const raw = payload && typeof payload === 'object' ? payload : {};
    const isTrain = getLearningMode() === 'train';
    const enriched = {
      ...raw,
      topicId: raw.topicId || (raw.sourceType === 'topic' ? raw.sourceId : '') || '',
      firstPrinciples: raw.firstPrinciples ?? raw.fpContext ?? null,
      simSnapshot: raw.simSnapshot ?? raw.labSnapshot ?? null,
      mistakeSnapshot: raw.mistakeSnapshot ?? null,
      forceSocratic: raw.forceSocratic === false ? false : Boolean(raw.forceSocratic || isTrain),
    };
    switchView('research');
    const resCtrl = appState.views.research;
    if (resCtrl) {
      if (typeof resCtrl.injectContext === 'function') {
        resCtrl.injectContext(enriched);
      } else if (typeof resCtrl.loadContext === 'function') {
        resCtrl.loadContext(enriched);
      }
    }
  },
  openInResearch(payload) {
    nav.openResearchWithContext(payload);
  },
  openAccountDrawer() {
    openDrawer('account');
  },
  openDrawer(drawerName) {
    openDrawer(drawerName);
  },
  closeDrawers() {
    closeDrawers();
  },
  toast(msg, type = 'info') {
    toast(msg, type);
  },
  refreshIndicators() {
    refreshGlobalIndicators();
  },
};

// ==================== GLOBAL EVENT WIRING ====================

function applyHashRoute({ isInitial = false } = {}) {
  const rawHash = location.hash.replace(/^#/, '').trim();
  const parts = rawHash.split('/').filter((p, idx) => idx === 0 || p.length > 0);
  const [viewPart, subId, thirdId] = parts;

  if (VALID_VIEWS.includes(viewPart)) {
    if (viewPart === 'cases' && subId === 'workshop') {
      nav.openWorkshop(thirdId ? decodeURIComponent(thirdId) : '');
      return;
    }
    if (isInitial && viewPart === 'lobby') {
      switchView('lobby', {}, { syncHash: false });
      return;
    }
    if (isInitial || viewPart !== appState.activeView) {
      const initParams = viewPart === 'cases' ? { subtab: 'cases' } : {};
      switchView(viewPart, initParams, { syncHash: false });
    } else if (viewPart === 'cases' && !subId) {
      appState.views.cases?.render?.({ subtab: 'cases' });
    }
    if (subId) {
      if (viewPart === 'curriculum') nav.openTopic(subId);
      else if (viewPart === 'history') nav.openMilestone(subId);
      else if (viewPart === 'cases') nav.openCase(subId);
      else if (viewPart === 'dojo') nav.openDojoForTopic(subId);
    }
  } else if (isInitial) {
    switchView('lobby', {}, { syncHash: false });
  }
}

function wireGlobalEvents() {
  // Topbar primary nav tabs
  document.querySelectorAll('button.nav-btn[data-view]').forEach((btn) => {
    btn.addEventListener('click', () => {
      switchView(btn.dataset.view);
    });
  });

  // Topbar drawer buttons
  const btnRadio = document.getElementById('btn-open-radio');
  if (btnRadio) btnRadio.addEventListener('click', () => openDrawer('radio'));

  const btnFormulas = document.getElementById('btn-open-formulas');
  if (btnFormulas) btnFormulas.addEventListener('click', () => openDrawer('formulas'));

  const btnAccount = document.getElementById('btn-open-account');
  if (btnAccount) btnAccount.addEventListener('click', () => openDrawer('account'));

  // Drawer backdrop & close buttons
  const backdrop = document.getElementById('drawer-backdrop');
  if (backdrop) backdrop.addEventListener('click', closeDrawers);

  document.querySelectorAll('[data-close-drawer]').forEach((btn) => {
    btn.addEventListener('click', closeDrawers);
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && appState.openDrawer) {
      closeDrawers();
    }
  });

  // Lobby & Brand [data-action="goto-*"] delegation
  document.addEventListener('click', (e) => {
    const actionBtn = e.target.closest('[data-action]');
    if (actionBtn) {
      const act = actionBtn.dataset.action || '';
      if (act === 'open-radio') {
        openDrawer('radio');
        return;
      }
      if (act === 'goto-workshop') {
        nav.openWorkshop();
        return;
      }
      if (act.startsWith('goto-')) {
        const view = act.slice(5);
        if (VALID_VIEWS.includes(view)) {
          switchView(view);
          return;
        }
      }
    }

    // Radar CTA buttons
    const radarBtn = e.target.closest('[data-radar-action]');
    if (radarBtn) {
      const rAct = radarBtn.dataset.radarAction;
      if (rAct === 'targeted-train') {
        nav.openTargetedDojo({ targetDim: radarBtn.dataset.targetDim || undefined });
      } else if (rAct === 'open-socratic') {
        nav.openInResearch({
          sourceType: 'custom',
          title: '第一性原理物理苏格拉底推演',
          subtitle: '6 维能力雷达薄弱点诊断',
          forceSocratic: true,
        });
      }
      return;
    }

    // Formula drawer jump to topic
    const jumpCard = e.target.closest('[data-formula-jump]');
    if (jumpCard) {
      const tid = jumpCard.dataset.formulaJump;
      closeDrawers();
      nav.openTopic(tid);
      return;
    }
  });

  // Formula drawer search input
  const formulaInput = document.getElementById('formula-search-input');
  if (formulaInput) {
    formulaInput.addEventListener('input', (e) => {
      appState.formulaQuery = e.target.value || '';
      renderFormulasDrawer();
    });
  }

  // Account drawer actions & form submission
  const accountBody = document.getElementById('account-drawer-body');
  if (accountBody) {
    accountBody.addEventListener('click', async (e) => {
      const pickChip = e.target.closest('[data-acc-pick-custom-model]');
      if (pickChip) {
        const pickedModel = String(pickChip.dataset.accPickCustomModel || '').trim();
        if (pickedModel) {
          const modelInput = document.getElementById('af-ai-model');
          if (modelInput) modelInput.value = pickedModel;
          const curCustom = getCustomAiConfig();
          if (curCustom.configured) {
            saveCustomAiConfig({ ...curCustom, model: pickedModel });
            refreshGlobalIndicators();
            renderAccountDrawer();
            window.dispatchEvent(new CustomEvent('quantaforge:authchange'));
            toast(`已选择兼容接口模型：${pickedModel}`, 'success');
          }
        }
        return;
      }

      const btn = e.target.closest('[data-acc-action]');
      if (!btn) return;
      const act = btn.dataset.accAction;

      if (act === 'sso-login') {
        await startSsoLogin('account_drawer', {
          onUnavailable: (msg) => {
            toast(msg, 'warn');
          },
        });
      } else if (act === 'sso-logout') {
        logoutSso();
        refreshGlobalIndicators();
        renderAccountDrawer();
        window.dispatchEvent(new CustomEvent('quantaforge:authchange'));
        toast('已退出从简账号登录。', 'info');
      } else if (act === 'set-channel') {
        const nextCh = btn.dataset.channel === 'custom' ? 'custom' : 'sso';
        saveAiModelPrefs({ preferredChannel: nextCh });
        refreshGlobalIndicators();
        renderAccountDrawer();
        window.dispatchEvent(new CustomEvent('quantaforge:authchange'));
        toast(
          nextCh === 'custom' ? '已切换优先通道为：自定义兼容接口' : '已切换优先通道为：从简平台模型',
          'success'
        );
      } else if (act === 'sync-platform-models') {
        btn.disabled = true;
        const origText = btn.textContent;
        btn.textContent = '同步中…';
        try {
          const res = await fetchPlatformModelCatalog({ force: true });
          const count = Array.isArray(res?.models) ? res.models.filter((m) => Boolean(m?.id)).length : 0;
          const src = res?.source || 'fallback';
          refreshGlobalIndicators();
          renderAccountDrawer();
          window.dispatchEvent(new CustomEvent('quantaforge:authchange'));
          toast(
            src === 'fallback'
              ? `主站实时拉取受限，已加载内置 ${count} 款平台模型快照 (fallback)`
              : `已同步 ${count} 款从简主站模型 (${src})`,
            src === 'fallback' ? 'warn' : 'success'
          );
        } finally {
          if (btn.isConnected) {
            btn.disabled = false;
            btn.textContent = origText;
          }
        }
      } else if (act === 'save-sso-model') {
        const inp = accountBody.querySelector('[data-acc-sso-model-input]');
        const modelId = String(inp ? inp.value : '').trim();
        saveAiModelPrefs({ ssoModel: modelId });
        refreshGlobalIndicators();
        renderAccountDrawer();
        window.dispatchEvent(new CustomEvent('quantaforge:authchange'));
        toast(
          modelId ? `已保存从简平台指定模型：${modelId}` : '已恢复从简平台默认模型（自动路由）',
          'success'
        );
      } else if (act === 'fetch-custom-models') {
        const formEl = document.getElementById('af-custom-ai-form');
        if (formEl) {
          const fd = new FormData(formEl);
          const baseUrl = String(fd.get('baseUrl') || '').trim();
          const apiKey = String(fd.get('apiKey') || '').trim();
          const model = String(fd.get('model') || '').trim();
          if (baseUrl && apiKey) {
            saveCustomAiConfig({ baseUrl, apiKey, model });
          }
        }
        btn.disabled = true;
        const origText = btn.textContent;
        btn.textContent = '拉取中…';
        try {
          const res = await fetchCustomApiModels();
          if (res.ok) {
            toast(`已拉取 ${res.models.length} 个可用模型，点击下方标签即可选用！`, 'success');
            refreshGlobalIndicators();
            renderAccountDrawer();
            window.dispatchEvent(new CustomEvent('quantaforge:authchange'));
          } else {
            toast(res.error || '拉取模型列表失败。', 'warn');
          }
        } finally {
          if (btn.isConnected) {
            btn.disabled = false;
            btn.textContent = origText;
          }
        }
      } else if (act === 'clear-custom-ai') {
        clearCustomAiConfig();
        saveAiModelPrefs({ preferredChannel: 'auto', customModels: [] });
        refreshGlobalIndicators();
        renderAccountDrawer();
        window.dispatchEvent(new CustomEvent('quantaforge:authchange'));
        toast('已清空自定义兼容 API 配置。', 'info');
      } else if (act === 'sync-cloud') {
        const ok = await store.syncWithCloud();
        if (ok) {
          toast('已将最新学习进度与错题状态同步至云端 SQLite。', 'success');
        } else {
          toast('当前处于本地离线模式，数据已安全保存在浏览器本地。', 'warn');
        }
      } else if (act === 'export-backup') {
        const raw = store.exportJson();
        const blob = new Blob([raw], { type: 'application/json;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        const dateTag = new Date().toISOString().slice(0, 10);
        a.href = url;
        a.download = `quantaforge-backup-${dateTag}.json`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(url);
        toast('已导出物理学习档案与科研笔记 JSON 备份。', 'success');
      }
    });

    accountBody.addEventListener('submit', (e) => {
      if (e.target.id !== 'af-custom-ai-form') return;
      e.preventDefault();
      const fd = new FormData(e.target);
      const baseUrl = String(fd.get('baseUrl') || '').trim();
      const apiKey = String(fd.get('apiKey') || '').trim();
      const model = String(fd.get('model') || '').trim();

      if (!baseUrl || !apiKey) {
        toast('请完整填写 API Base URL 与 API Key。', 'warn');
        return;
      }

      saveCustomAiConfig({ baseUrl, apiKey, model });
      refreshGlobalIndicators();
      renderAccountDrawer();
      window.dispatchEvent(new CustomEvent('quantaforge:authchange'));
      toast('兼容 API 接口已保存并就绪，现在可以直接在 AI 科研台流式推演！', 'success');
    });

    accountBody.addEventListener('change', async (e) => {
      if (e.target.matches('[data-acc-sso-model-select]')) {
        const rawVal = String(e.target.value || '').trim();
        if (rawVal === '__custom_input__') {
          const inp = accountBody.querySelector('[data-acc-sso-model-input]');
          if (inp) {
            inp.focus();
            inp.select();
          }
          toast('请在下方输入框填写自定义平台模型 ID 并点击「保存」。', 'info');
          return;
        }
        const modelId = rawVal;
        saveAiModelPrefs({ ssoModel: modelId });
        refreshGlobalIndicators();
        renderAccountDrawer();
        window.dispatchEvent(new CustomEvent('quantaforge:authchange'));
        toast(
          modelId ? `已切换从简平台模型：${modelId}` : '已切换为从简平台默认模型（自动路由）',
          'success'
        );
        return;
      }

      if (!e.target.matches('[data-acc-import-file]')) return;
      const file = e.target.files?.[0];
      if (!file) return;
      try {
        const text = await file.text();
        const ok = store.importJson(text);
        if (ok) {
          refreshGlobalIndicators();
          toast('学习档案与科研笔记备份已成功恢复！', 'success');
          if (appState.views[appState.activeView]?.render) {
            appState.views[appState.activeView].render();
          }
        } else {
          toast('备份文件格式无效，请选择由 QuantaForge 导出的 JSON 文件。', 'error');
        }
      } catch {
        toast('读取备份文件失败，请重试。', 'error');
      } finally {
        e.target.value = '';
      }
    });
  }

  // URL hash navigation support
  window.addEventListener('hashchange', () => {
    applyHashRoute({ isInitial: false });
  });

  // Listen to global learningMode change ('explore' | 'train')
  window.addEventListener(LEARNING_MODE_EVENT, (ev) => {
    const mode = ev?.detail?.mode || getLearningMode();
    renderLobbyRadar();
    if (appState.openDrawer === 'formulas') {
      renderFormulasDrawer();
    }
    const activeCtrl = appState.views[appState.activeView];
    if (activeCtrl && typeof activeCtrl.render === 'function') {
      activeCtrl.render();
    }
    if (ev?.detail?.source === 'topbar-pill') {
      toast(
        mode === 'train'
          ? '已切换至 ⚔️ 训练模式：开启 POE 先验押注、折叠自检与苏格拉底防剧透。'
          : '已切换至 🔭 探索模式：0 延迟直觉速览与自由物理实验。',
        'info'
      );
    }
  });

  // Fallback bridge so Labs mounted from Cases or anywhere can jump into Socratic Coach
  window.addEventListener('quantaforge:ask-coach', (ev) => {
    const d = ev?.detail || {};
    const topic = d.topicId ? TOPICS.find((t) => t.id === d.topicId) : null;
    nav.openInResearch({
      sourceType: 'lab_poe',
      sourceId: d.labId || '',
      topicId: d.topicId || '',
      pillarId: d.pillarId || topic?.pillarId || '',
      forceSocratic: true,
      suggestedMode: 'socratic',
      mode: 'socratic',
      title: `${d.title || topic?.title || '物理仿真实验'} · POE 误差复盘`,
      subtitle: topic ? `${pillarMap.get(topic.pillarId)?.shortName || ''} · ${topic.code}` : '物理仿真实验室',
      formulaLatex: topic?.formulaLatex || '',
      summary: topic?.intuition || '',
      firstPrinciples: topic?.firstPrinciples || null,
      simSnapshot: d.simSnapshot || null,
      prompt: `我刚在物理仿真「${d.title || d.labId || ''}」完成先验押注与实验观测，请不要直接告诉我答案，用苏格拉底反问帮我从量纲和主导机制拆解误差原因。`,
    });
  });

  // Listen to auth changes from subviews (e.g. AUTH_EXPIRED inside research view)
  window.addEventListener('quantaforge:authchange', () => {
    refreshGlobalIndicators();
    if (appState.openDrawer === 'account') {
      renderAccountDrawer();
    }
    if (appState.views.research && typeof appState.views.research.refreshAuthUi === 'function') {
      appState.views.research.refreshAuthUi();
    }
  });
}

// ==================== BOOTSTRAP ====================

async function bootstrap() {
  initThemeController();
  const modeSlot = document.getElementById('study-mode-slot');
  if (modeSlot) {
    appState.modeToggleCleanup = mountStudyModeToggle(modeSlot);
  }
  wireGlobalEvents();

  // 1. Handle Congjian SSO OAuth Callback first (if returning from /__oc_site_auth)
  try {
    const cb = await handleSsoCallback();
    if (cb?.handled) {
      if (cb.ok) {
        const ch = getAiChannelState();
        toast(`欢迎回来，${ch.auth?.displayName || '从简用户'}！平台模型通道已授权就绪。`, 'success');
      } else if (cb.error) {
        toast(cb.error, 'error');
      }
    }
  } catch {
    // never block startup on OAuth callback error
  }

  // 2. Initialize local + cloud store
  try {
    await store.init();
  } catch {
    // fallback safely to local state
  }

  // 3. Initialize persistent Radio Player Engine & Global Triggers
  radioPlayer.init({ nav, toast, openDrawer, closeDrawers });
  const totalRadioCount = RADIO_TRACKS.length || 49;
  const syncRadioEntryIndicators = (rState) => {
    const btnRadio = document.getElementById('btn-open-radio');
    if (btnRadio) {
      btnRadio.classList.toggle('is-playing', Boolean(rState?.isPlaying));
      btnRadio.setAttribute(
        'title',
        rState?.isPlaying && rState?.activeTrack
          ? `正在播放：${rState.activeTrack.title}（点击展开随身听）`
          : `打开物理随身听电台（${totalRadioCount} 讲闭眼听 / 锁屏连播）`
      );
    }
    const heroRadioBtn = document.getElementById('btn-hero-radio');
    if (heroRadioBtn) {
      heroRadioBtn.classList.toggle('is-playing', Boolean(rState?.isPlaying));
      const labelSpan = heroRadioBtn.querySelector('span');
      if (labelSpan) {
        if (rState?.isPlaying && rState?.activeTrack) {
          labelSpan.textContent = `⏸ 正在收听 · ${rState.activeTrack.title}`;
        } else {
          labelSpan.textContent = `🎧 闭眼听电台（${totalRadioCount} 讲）`;
        }
      }
    }
  };
  radioPlayer.subscribe((rState, reason) => {
    if (reason === 'time') return;
    syncRadioEntryIndicators(rState);
  });
  syncRadioEntryIndicators(radioPlayer.getState());

  // 4. Initialize all 5 sub-view controllers with unified `nav`
  const elCurriculum = document.getElementById('view-curriculum');
  const elHistory = document.getElementById('view-history');
  const elCases = document.getElementById('view-cases');
  const elDojo = document.getElementById('view-dojo');
  const elResearch = document.getElementById('view-research');

  if (elCurriculum) appState.views.curriculum = initCurriculumView(elCurriculum, nav);
  if (elHistory) appState.views.history = initHistoryView(elHistory, nav);
  if (elCases) appState.views.cases = initCasesView(elCases, nav);
  if (elDojo) appState.views.dojo = initDojoView(elDojo, nav);
  if (elResearch) appState.views.research = initResearchView(elResearch, nav);

  // 4. Mount Lobby 3-second Intuition Sandbox
  const heroSandboxHost = document.getElementById('hero-sandbox-host');
  if (heroSandboxHost) {
    appState.heroSandboxCleanup = mountHeroSandbox(heroSandboxHost);
  }

  // 5. Subscribe to store & telemetry updates for real-time KPI, topbar badges & 6-dim radar
  store.subscribe(() => {
    refreshGlobalIndicators();
  });
  onFpEventRecorded(() => {
    renderLobbyRadar();
    if (appState.openDrawer === 'formulas') {
      renderFormulasDrawer();
    }
  });
  refreshGlobalIndicators();

  // 6. Resolve initial view from URL hash
  applyHashRoute({ isInitial: true });

  // 7. Probe SQLite backend health & cloud 6-dim radar asynchronously
  probeBackendHealth()
    .then(async (res) => {
      appState.backendHealth = {
        ok: Boolean(res?.ok),
        checked: true,
        version: res?.version || '',
        stats: res?.stats || null,
      };
      if (appState.openDrawer === 'account') {
        renderAccountDrawer();
      }
      if (res?.ok) {
        const cloudRadar = await fetchCloudRadar();
        if (cloudRadar) {
          appState.cloudRadar = cloudRadar;
          renderLobbyRadar();
          if (appState.openDrawer === 'formulas') {
            renderFormulasDrawer();
          }
        }
      }
    })
    .catch(() => {
      appState.backendHealth = { ok: false, checked: true, version: '', stats: null };
    });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', bootstrap, { once: true });
} else {
  bootstrap();
}
