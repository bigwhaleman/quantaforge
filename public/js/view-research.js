// 格物天枢 · QuantaForge — AI 物理科研深化工作台 (5 大模式含苏格拉底防剧透教练 SSE 流式推导 + 站内上下文胶囊 + 云端 SQLite 科研笔记)
import { TOPICS, PILLARS } from './data/curriculum-data.js';
import { renderMarkdownMath, renderInlineMathText, renderLatex } from './math-render.js';
import {
  callPlatformAiStream,
  getAiChannelState,
  getAiModelPrefs,
  saveAiModelPrefs,
  saveCustomAiConfig,
  getPlatformModelCatalog,
  getPlatformModelCatalogMeta,
  fetchPlatformModelCatalog,
  startSsoLogin,
  PlatformAiError,
  buildCongjianUrl,
} from './sso-ai.js';
import { store } from './store.js';
import {
  SOCRATIC_MODE_DEF,
  createSocraticSession,
  advanceSocraticSession,
  buildSocraticSystemPrompt,
  parseCoachMetaAndClean,
  buildDraftAuditPrompt,
  renderSocraticHeader,
  highlightAuditTagsHtml,
} from './core/socratic-coach.js';

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function formatDateShort(iso) {
  if (!iso) return '刚刚';
  try {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return String(iso).slice(0, 16);
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    const hh = String(d.getHours()).padStart(2, '0');
    const mm = String(d.getMinutes()).padStart(2, '0');
    return `${m}-${day} ${hh}:${mm}`;
  } catch {
    return '刚刚';
  }
}

export const RESEARCH_MODES = [
  {
    id: 'intuition',
    icon: '🔭',
    name: '物理图像与第一性原理',
    shortName: '物理图像',
    desc: '直击对称性、作用量与守恒律，建立清晰可迁移的物理图像',
    temperature: 0.35,
    systemPrompt: `你是「格物天枢 · QuantaForge」的首席理论与实验物理导师。你的任务是从第一性原理出发，帮助学习者与科研工作者看穿方程背后的物理图像、对称性与守恒本质，而不止步于死记公式。
请遵循以下输出规范：
1. 结构清晰，使用 Markdown 标题分段：**核心物理图像** → **对称性与第一性原理表述** → **关键方程与物理量含义** → **极限退化与直觉校验** → **现代前沿物理延伸**。
2. 所有物理方程与符号务必使用标准 LaTeX：行内公式用 $...$，独立块级公式用 $$...$$，严禁出现未闭合的 $ 或乱码。
3. 善用理想思想实验、特征尺度对比与能量/相空间图像揭示深层机制。`,
    starters: [
      '请从最小作用量原理与路径积分相位干涉出发，直觉讲透经典轨道为何恰好是量子路径的驻相点',
      '为什么电磁场中的规范不变性不仅仅是一种数学冗余，而是决定电荷守恒与阿哈罗诺夫-玻姆相位的物理基石？',
      '请用相空间与自由能景观的物理图像，直观拆解伊辛模型自发对称破缺与朗道二阶相变',
    ],
  },
  {
    id: 'derivation',
    icon: '📐',
    name: '方程推导与量纲微扰检验',
    shortName: '推导检验',
    desc: '严密推演微分方程与变分骨架，同步做量纲、渐近与微扰核验',
    temperature: 0.25,
    systemPrompt: `你是「格物天枢 · QuantaForge」的理论物理推导与微扰分析专家。你的职责是给出无跳步、物理量纲自洽的方程推导，并用渐近极限和微扰展开交叉验证每一步结论。
请严格遵循以下结构：
1. **出发假设与无量纲化**：明确物理前提、参考系/规范选择及关键无量纲参数（如 $\\alpha, Re, \\beta, v/c$ 等）。
2. **分步方程推导**：逐行呈现变分/算符/张量推导过程，所有公式规范使用 $...$ 与 $$...$$ LaTeX。
3. **量纲与极限退化检验**：对最终结果进行国际单位制或自然单位制量纲核查，并检验经典极限（$\\hbar\\to 0$）、低速极限（$v/c\\to 0$）或弱耦合极限。
4. **微扰展开与适用边界**：指出领头阶与高阶修正项，明确近似破裂的临界尺度。`,
    starters: [
      '请从拉格朗日量出发，推导带电粒子在电磁场中的欧拉-拉格朗日方程与洛伦兹力，并检验规范变换不变性',
      '请用 WKB 近似推导一维势垒量子隧穿透射系数，并检验势垒高宽极限与半经典失效条件',
      '请从弱场线性化爱因斯坦场方程出发，推导引力波四极辐射功率公式并做完整量纲检验',
    ],
  },
  {
    id: 'modeling',
    icon: '🧭',
    name: '跨尺度物理建模与近似选型',
    shortName: '物理建模',
    desc: '提炼主导能量尺度与无量纲数，在多尺度模型与数值方法间做权衡',
    temperature: 0.45,
    systemPrompt: `你是「格物天枢 · QuantaForge」的跨尺度物理建模与计算物理顾问。你的专长是将复杂的真实物理与工程系统，通过尺度分离、量级估算与有效理论转化为可解析或可数值模拟的物理模型。
请按以下结构提供可落地的建模方案：
1. **特征尺度与无量纲数分析**：用 Markdown 表格列出核心物理量、特征尺度、单位与主导无量纲数（如雷诺数、德拜长度、费米能、品质因数 $Q$ 等）。
2. **控制方程与边界/初始条件**：写出有效哈密顿量、连续介质场方程或输运方程（规范使用 $...$ 与 $$...$$ LaTeX）。
3. **多尺度近似框架对比**：对比至少 2 种物理模型或数值求解器（如平均场 vs 蒙特卡洛、分子动力学 vs 连续流体、第一性原理 DFT vs 紧束缚模型）的精度、算力与适用条件。
4. **验证基准与敏感度分析**：给出解析基准算例、守恒量数值漂移监控与参数敏感度扫描路线。`,
    starters: [
      '在托卡马克磁约束聚变等离子体模拟中，何时应选用理想 MHD、双流体模型还是回旋动理学（Gyrokinetics）？',
      '如何对低温超导量子比特（Transmon）建立包含约瑟夫森非线性、电磁谐振腔耦合与热浴退相干的有效哈密顿量？',
      '针对微纳尺度稀薄气体或半导体热输运，连续介质纳维-斯托克斯/傅里叶定律何时失效？应如何过渡到玻尔兹曼输运方程？',
    ],
  },
  {
    id: 'experiment',
    icon: '🧪',
    name: '实验方案、误差预算与反例审计',
    shortName: '实验审计',
    desc: '设计精密物理实验与噪声预算，审查理论推导漏洞与概念反例',
    temperature: 0.35,
    systemPrompt: `你是「格物天枢 · QuantaForge」的精密实验物理学家与物理审稿审计专家。你的职责是审查物理实验方案的信噪比与系统误差预算，并对物理猜想或错题推导进行锋利的反例审计。
请按以下结构展开严谨分析：
1. **核心判据 / 结论速判**：明确实验可测性瓶颈（信噪比、分辨率、噪声基底）或判断给定物理陈述「成立 / 条件成立 / 存在概念漏洞」。
2. **噪声与误差预算拆解**：按量子散粒噪声、热涨落噪声、机械/电磁隔离与系统漂移建立误差预算表（规范使用 $...$ / $$...$$ LaTeX）。
3. **隐含前提与反例构造**：揪出容易被忽略的参考系、绝热条件、热平衡假设、局域隐变量漏洞或量子退相干影响，并给出最简物理反例。
4. **改进实验协议与校准方案**：给出可执行的标定步骤、对照实验（Null Test）与防踩坑物理口诀。`,
    starters: [
      '以 LIGO 激光干涉引力波探测器为例，请拆解其在低频（地震/悬丝热噪声）与高频（量子散粒噪声）的完整噪声预算与标准量子极限',
      '请审计这个常见物理误区：「量子纠缠态中对粒子 A 的测量会瞬间改变粒子 B 的状态，因此可以实现超光速信息传递」',
      '在贝尔不等式 CHSH 实验验证中，局域性漏洞与探测效率漏洞分别如何产生？无漏洞贝尔实验如何关闭它们？',
    ],
  },
  {
    ...SOCRATIC_MODE_DEF,
    temperature: 0.35,
    systemPrompt: '',
    starters: [
      '我想从对称性与量纲分析自主推导量子势垒隧穿透射率的指数标度，请用苏格拉底反问引导我，不要直接给答案',
      '请考我一个关于白矮星电子简并压与钱德拉塞卡质量极限标度律的第一性原理问题，让我先猜再逐步推演',
      '我把我的洛伦兹变换/拉格朗日量推导草稿贴给你，请逐行标记 [OK] / [GAP] / [FALLACY] 并反问我漏洞所在',
    ],
  },
];

const SOURCE_LABELS = {
  topic: '物理专题上下文',
  history: '物理史脉上下文',
  case: '科技案例上下文',
  dojo: '道场错题上下文',
  lab_poe: '仿真 POE 误差快照',
  note: '物理笔记续写',
  custom: '自定义研读上下文',
};

function getModeById(id) {
  return RESEARCH_MODES.find((m) => m.id === id) || RESEARCH_MODES[0];
}

function buildContextSuggestions(ctx, modeId) {
  if (Array.isArray(ctx?.suggestions) && ctx.suggestions.length >= 2) {
    return ctx.suggestions.slice(0, 3);
  }
  const title = ctx?.title || '当前物理主题';
  if (modeId === 'socratic') {
    if (ctx?.simSnapshot) {
      return [
        `我的仿真先验押注与实际观测有偏差，请从量纲和主导物理机制反问我错在哪一步（不要直接揭晓答案）`,
        `如果关闭刚才的反事实物理开关，请引导我自己推演系统会如何定性崩塌`,
        `我想把对「${title}」的量纲与标度推导草稿交给你逐行审计`,
      ];
    }
    if (ctx?.mistakeSnapshot) {
      return [
        `我在「${title}」这道题踩了坑，请不要直接给答案，先用一个反问帮我定位物理前提漏洞`,
        `帮我从退化极限与量纲一致性检验这道错题为何不自洽`,
        `让我先口述我的修正思路，请你按苏格拉底脚手架逐层拷问`,
      ];
    }
    return [
      `请针对「${title}」向我提出第一个摸底反问（关于核心对称性或作用量起点），不要剧透结论`,
      `让我先猜测「${title}」在极端退化极限下的行为，请你校验并反问我的直觉盲区`,
      `我想提交「${title}」的推导草稿，请你逐行标记 [OK]/[GAP]/[FALLACY]`,
    ];
  }
  if (modeId === 'derivation') {
    return [
      `请给出「${title}」核心方程的逐行推导，并完成量纲与极限退化检验`,
      `对「${title}」做微扰展开，指出领头阶与高阶修正项的物理意义`,
      `在什么特征尺度或强耦合条件下，「${title}」的标准解析近似会失效？`,
    ];
  }
  if (modeId === 'modeling') {
    return [
      `列出「${title}」的主导无量纲数、特征尺度表与多尺度建模方案对比`,
      `如何将「${title}」的物理机制转化为可数值仿真的离散求解框架？`,
      `引入耗散、噪声或非均匀边界后，如何对「${title}」模型进行修正？`,
    ];
  }
  if (modeId === 'experiment') {
    return [
      `设计验证「${title}」的精密物理实验方案，并列出关键噪声与误差预算`,
      `研习与应用「${title}」最常见的 3 个物理概念陷阱与锋利反例是什么？`,
      `在真实实验测量中，如何通过对照实验（Null Test）排除系统误差干扰？`,
    ];
  }
  return [
    `从对称性与第一性原理出发，帮我重构「${title}」的核心物理图像`,
    `用理想思想实验与量级估算，直观解释「${title}」为何呈现该物理规律`,
    `「${title}」如何衔接当代凝聚态、量子信息或前沿高能物理研究？`,
  ];
}

export function initResearchView(rootEl, nav) {
  const topicMap = new Map(TOPICS.map((t) => [t.id, t]));
  const pillarMap = new Map(PILLARS.map((p) => [p.id, p]));

  const state = {
    mode: 'intuition',
    context: null,
    socraticSession: createSocraticSession(),
    draftAuditText: '',
    messages: [],
    draft: '',
    streaming: false,
    abortController: null,
    noteSearch: '',
    selectedNoteId: null,
    rafPending: false,
    editingCustomModel: false,
    customModelDraft: '',
  };

  function ensureSocraticSession(forceReset = false) {
    if (forceReset || !state.socraticSession) {
      state.socraticSession = createSocraticSession(state.context || {});
    }
    return state.socraticSession;
  }

  function openAccount() {
    if (typeof nav?.openAccountDrawer === 'function') {
      nav.openAccountDrawer();
    } else if (typeof nav?.openDrawer === 'function') {
      nav.openDrawer('account');
    }
  }

  function buildSystemPrompt() {
    if (state.mode === 'socratic') {
      return buildSocraticSystemPrompt(ensureSocraticSession(false));
    }
    const modeObj = getModeById(state.mode);
    let sys = modeObj.systemPrompt;
    if (state.context) {
      const ctxParts = [
        `\n\n【当前站内物理研读上下文】`,
        `来源：${SOURCE_LABELS[state.context.sourceType] || '格物天枢站内研读'}`,
        `标题：${state.context.title || ''}`,
        state.context.subtitle ? `副标题：${state.context.subtitle}` : '',
        state.context.formulaLatex ? `核心方程：$$${state.context.formulaLatex}$$` : '',
        state.context.summary ? `背景摘要：${state.context.summary}` : '',
        `请紧扣上述物理上下文展开深入推导与剖析，避免泛泛而谈。`,
      ].filter(Boolean);
      sys += ctxParts.join('\n');
    }
    return sys;
  }

  function buildSsoGroupedOptgroupsHtml({
    catalog,
    currentVal,
    extraSsoModels,
    compact = false,
    authLoggedIn = false,
    includeCustomInput = false,
    groupPrefix = '',
  }) {
    const defaultItem = catalog.find((p) => p.id === '') || {
      id: '',
      label: '平台默认（自动路由）',
      desc: '由从简平台自动分配',
      family: '自动路由',
      costX: null,
    };
    const defaultVal = `sso:${defaultItem.id}`;
    const defaultText = compact
      ? defaultItem.label
      : `${defaultItem.label}${defaultItem.desc ? ` · ${defaultItem.desc}` : ''}`;

    const autoLabel = groupPrefix
      ? `${groupPrefix}（自动路由）`
      : authLoggedIn
        ? '从简平台（自动路由）'
        : '从简平台（自动路由 · 登录后生效）';

    let html = `
      <optgroup label="${escapeHtml(autoLabel)}">
        <option value="${escapeHtml(defaultVal)}" ${currentVal === defaultVal ? 'selected' : ''}>${escapeHtml(defaultText)}</option>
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
          const val = `sso:${p.id}`;
          const costTag = typeof p.costX === 'number' && Number.isFinite(p.costX) ? ` · x${p.costX}` : '';
          const text = `${p.label}${costTag}`;
          return `<option value="${escapeHtml(val)}" ${currentVal === val ? 'selected' : ''}>${escapeHtml(text)}</option>`;
        })
        .join('');
      const famLabel = groupPrefix ? `${groupPrefix} · ${fam}` : fam;
      html += `<optgroup label="${escapeHtml(famLabel)}">${opts}</optgroup>`;
    }

    if (extraSsoModels.length > 0 || includeCustomInput) {
      const extraOpts = extraSsoModels
        .map((id) => {
          const val = `sso:${id}`;
          return `<option value="${escapeHtml(val)}" ${currentVal === val ? 'selected' : ''}>${escapeHtml(id)} (自定义)</option>`;
        })
        .join('');
      const customInputOpt = includeCustomInput
        ? `<option value="__custom_input__">✏️ 自定义模型 ID…</option>`
        : '';
      html += `<optgroup label="自定义模型">${extraOpts}${customInputOpt}</optgroup>`;
    }

    return html;
  }

  function buildModelSelectGroupsHtml({ compact = false } = {}) {
    const ch = getAiChannelState();
    const prefs = ch.prefs || getAiModelPrefs();
    const custom = ch.custom || {};
    const auth = ch.auth || {};
    const catalog = getPlatformModelCatalog();

    const ssoPresetIds = new Set(catalog.map((p) => p.id));
    const extraSsoModels = (prefs.ssoCustomModels || []).filter((id) => id && !ssoPresetIds.has(id));
    if (prefs.ssoModel && !ssoPresetIds.has(prefs.ssoModel) && !extraSsoModels.includes(prefs.ssoModel)) {
      extraSsoModels.unshift(prefs.ssoModel);
    }

    const customModelPool = [];
    const customSeen = new Set();
    for (const id of [custom.model, ...(prefs.customModels || [])]) {
      const clean = String(id || '').trim();
      if (clean && !customSeen.has(clean)) {
        customSeen.add(clean);
        customModelPool.push(clean);
      }
    }

    const currentVal =
      ch.channel === 'custom'
        ? `custom:${custom.model || 'gpt-4o-mini'}`
        : `sso:${prefs.ssoModel || ''}`;

    const customOptionsHtml = customModelPool
      .slice(0, 30)
      .map((id) => {
        const val = `custom:${id}`;
        return `<option value="${escapeHtml(val)}" ${currentVal === val ? 'selected' : ''}>${escapeHtml(id)}</option>`;
      })
      .join('');

    let groupsHtml = '';
    if (ch.channel === 'custom') {
      groupsHtml += `
        <optgroup label="自定义兼容 API 模型">
          ${customOptionsHtml || `<option value="custom:gpt-4o-mini" selected>gpt-4o-mini</option>`}
          <option value="__custom_input__">✏️ 自定义模型 ID…</option>
        </optgroup>
      `;
      if (auth.loggedIn) {
        groupsHtml += buildSsoGroupedOptgroupsHtml({
          catalog,
          currentVal,
          extraSsoModels,
          compact,
          authLoggedIn: true,
          includeCustomInput: false,
          groupPrefix: '切回从简平台',
        });
      }
    } else {
      groupsHtml += buildSsoGroupedOptgroupsHtml({
        catalog,
        currentVal,
        extraSsoModels,
        compact,
        authLoggedIn: Boolean(auth.loggedIn),
        includeCustomInput: true,
      });
      if (custom.configured) {
        groupsHtml += `
          <optgroup label="切换到自定义兼容 API">
            ${customOptionsHtml}
          </optgroup>
        `;
      }
    }
    return groupsHtml;
  }

  function renderModelPicker({ compact = false } = {}) {
    const groupsHtml = buildModelSelectGroupsHtml({ compact });
    return `
      <div class="af-model-picker-wrap${compact ? ' is-compact' : ''}">
        <span class="af-model-picker-ico" aria-hidden="true">🤖</span>
        <select
          class="af-model-select"
          aria-label="选择 AI 回答模型"
          data-res-model-select
          data-res-model-compact="${compact ? '1' : '0'}"
          ${state.streaming ? 'disabled' : ''}
        >
          ${groupsHtml}
        </select>
        ${
          !compact
            ? `<button type="button" class="af-btn af-btn-ghost af-btn-xs" data-res-action="toggle-custom-model" title="手动输入自定义模型 ID" ${state.streaming ? 'disabled' : ''}>✏️</button>`
            : ''
        }
      </div>
    `;
  }

  function refreshModelSelectsInPlace() {
    if (state.streaming) return;
    const selects = rootEl.querySelectorAll('[data-res-model-select]');
    selects.forEach((sel) => {
      const compact = sel.dataset.resModelCompact === '1';
      sel.innerHTML = buildModelSelectGroupsHtml({ compact });
    });
  }

  function ensureCatalogSyncedInBackground() {
    if (getPlatformModelCatalogMeta().syncedInSession) return;
    fetchPlatformModelCatalog()
      .then(() => {
        if (!state.streaming && rootEl.classList.contains('active')) {
          refreshModelSelectsInPlace();
        }
      })
      .catch(() => {});
  }

  function renderCustomModelInputRow() {
    if (!state.editingCustomModel) return '';
    const ch = getAiChannelState();
    const hint =
      ch.channel === 'custom'
        ? '输入兼容 API 模型 ID（如 deepseek-reasoner / qwen-max）'
        : '输入从简平台模型 ID（留空则恢复平台默认自动路由）';
    return `
      <div class="af-model-custom-row" data-res-custom-model-row>
        <input
          type="text"
          class="af-input"
          placeholder="${escapeHtml(hint)}"
          value="${escapeHtml(state.customModelDraft)}"
          data-res-custom-model-input
        />
        <button type="button" class="af-btn af-btn-primary af-btn-xs" data-res-action="apply-custom-model">应用模型</button>
        <button type="button" class="af-btn af-btn-ghost af-btn-xs" data-res-action="cancel-custom-model">取消</button>
      </div>
    `;
  }

  function renderChannelBar() {
    const ch = getAiChannelState();
    const pillCls = ch.ready ? 'ready' : 'warn';
    const dotColor = ch.ready ? 'var(--af-emerald)' : 'var(--af-amber)';
    const labelText =
      ch.channel === 'sso'
        ? `从简平台 · ${ch.auth?.displayName || '已登录'} · ${ch.activeModel || '平台默认'}`
        : ch.channel === 'custom'
          ? `兼容 API · ${ch.activeModel || 'custom'}`
          : '未授权模型通道 · 请登录从简或配置兼容 API';

    return `
      <div class="af-res-status-bar" data-res-channel-bar>
        <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;min-width:0;">
          <button type="button" class="af-status-pill ${pillCls}" style="cursor:pointer;" data-res-action="${ch.ready ? 'open-account' : 'sso-login'}">
            <span class="af-dot" style="background:${dotColor};"></span>
            <span>${escapeHtml(labelText)}</span>
          </button>
          ${renderModelPicker({ compact: false })}
        </div>
        <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
          ${
            !ch.ready
              ? `<button type="button" class="af-btn af-btn-primary af-btn-xs" data-res-action="sso-login">🔑 一键登录从简</button>`
              : ''
          }
          <button type="button" class="af-btn af-btn-secondary af-btn-xs" data-res-action="open-account">
            ⚙️ ${ch.ready ? '账号与模型接口' : '配置兼容 API'}
          </button>
        </div>
        ${renderCustomModelInputRow()}
      </div>
    `;
  }

  function renderContextCapsule() {
    if (!state.context) return '';
    const ctx = state.context;
    const suggestions = buildContextSuggestions(ctx, state.mode);
    const topic = ctx.topicId ? topicMap.get(ctx.topicId) : null;

    return `
      <div class="af-res-context-card">
        <div style="display:flex;align-items:flex-start;justify-content:space-between;gap:10px;">
          <div style="display:flex;align-items:center;flex-wrap:wrap;gap:7px;min-width:0;">
            <span class="af-badge af-badge-accent">${escapeHtml(SOURCE_LABELS[ctx.sourceType] || '物理研读上下文')}</span>
            <strong style="font-size:14px;color:var(--af-ink);">${escapeHtml(ctx.title || '站内上下文')}</strong>
            ${ctx.subtitle ? `<span style="font-size:12px;color:var(--af-ink-2);">${escapeHtml(ctx.subtitle)}</span>` : ''}
          </div>
          <div style="display:flex;align-items:center;gap:6px;flex-shrink:0;">
            ${
              topic
                ? `<button type="button" class="af-btn af-btn-ghost af-btn-xs" data-res-open-topic="${escapeHtml(topic.id)}">查看专题</button>`
                : ''
            }
            <button type="button" class="af-btn af-btn-ghost af-btn-xs" data-res-action="dismiss-context" aria-label="关闭研读上下文">✕</button>
          </div>
        </div>

        ${
          ctx.summary
            ? `<div style="font-size:12.5px;line-height:1.55;color:var(--af-ink-2);">${renderInlineMathText(ctx.summary)}</div>`
            : ''
        }

        ${
          ctx.simSnapshot
            ? `
          <div style="display:flex;align-items:center;flex-wrap:wrap;gap:6px;padding:7px 10px;border-radius:8px;background:var(--af-surface);border:1px solid var(--af-amber-border);font-size:12px;">
            <span class="af-badge af-badge-amber">🧪 仿真误差快照 · ${escapeHtml(ctx.simSnapshot.labId || 'Lab')}</span>
            ${ctx.simSnapshot.prediction !== undefined && ctx.simSnapshot.prediction !== null ? `<span>先验押注：<strong>${escapeHtml(String(ctx.simSnapshot.prediction))}</strong></span>` : ''}
            ${ctx.simSnapshot.observed !== undefined && ctx.simSnapshot.observed !== null ? `<span>观测：<strong>${escapeHtml(String(ctx.simSnapshot.observed))}</strong></span>` : ''}
            ${Number.isFinite(Number(ctx.simSnapshot.errorRatio)) ? `<span class="tabular-nums">误差比：<strong>${Number(ctx.simSnapshot.errorRatio).toFixed(2)}</strong></span>` : ''}
            ${Array.isArray(ctx.simSnapshot.togglesOff) && ctx.simSnapshot.togglesOff.length ? `<span>已触发反事实：<strong>${escapeHtml(ctx.simSnapshot.togglesOff.join('、'))}</strong></span>` : ''}
          </div>
        `
            : ''
        }

        ${
          ctx.mistakeSnapshot
            ? `
          <div style="display:flex;align-items:center;flex-wrap:wrap;gap:6px;padding:7px 10px;border-radius:8px;background:var(--af-surface);border:1px solid var(--af-crimson-border);font-size:12px;">
            <span class="af-badge af-badge-crimson">🔥 错题快照${ctx.mistakeSnapshot.kind ? ` · ${escapeHtml(ctx.mistakeSnapshot.kind)}` : ''}</span>
            ${ctx.mistakeSnapshot.trapTag ? `<span>陷阱标签：<strong>${escapeHtml(ctx.mistakeSnapshot.trapTag)}</strong></span>` : ''}
            ${ctx.mistakeSnapshot.diagnostic ? `<span>诊断：${escapeHtml(ctx.mistakeSnapshot.diagnostic)}</span>` : ''}
          </div>
        `
            : ''
        }

        ${
          ctx.firstPrinciples
            ? `
          <div style="display:flex;align-items:center;flex-wrap:wrap;gap:6px;font-size:11.5px;color:var(--af-ink-2);">
            <span class="fp-tier-badge">⚡ 已注入五维第一性原理骨架</span>
            <span>包含对称性、作用量、无量纲标度、退化极限与失效边界</span>
          </div>
        `
            : ''
        }

        ${
          ctx.formulaLatex
            ? `<div class="af-formula-box af-formula-box-sm" style="background:var(--af-surface);text-align:center;">${renderLatex(ctx.formulaLatex, true)}</div>`
            : ''
        }

        <div class="af-res-quick-chips">
          ${suggestions
            .map(
              (s) => `
            <button type="button" class="af-chip" style="background:var(--af-surface);" data-res-quick-prompt="${escapeHtml(s)}" ${state.streaming ? 'disabled' : ''}>
              ✦ ${escapeHtml(s)}
            </button>
          `
            )
            .join('')}
        </div>
      </div>
    `;
  }

  function renderErrorCard(err) {
    const code = err?.code || 'AI_ERROR';
    const isAuthIssue = ['AUTH_REQUIRED', 'AUTH_EXPIRED', 'EDGE_AI_UNAVAILABLE', 'CUSTOM_AUTH_ERROR'].includes(code);
    const isQuota = code === 'QUOTA_EXCEEDED';
    const isModelOrStreamIssue = ['EMPTY_RESPONSE', 'MODEL_UNAVAILABLE', 'STREAM_ERROR'].includes(code);

    const titleText =
      code === 'AUTH_REQUIRED' || code === 'AUTH_EXPIRED'
        ? '🔐 请先授权模型通道后继续物理推演'
        : code === 'EDGE_AI_UNAVAILABLE'
          ? '⚡ 当前节点未挂载平台代理，可立即切换兼容 API'
          : isQuota
            ? '📊 当前额度或频率受限'
            : code === 'MODEL_UNAVAILABLE'
              ? `🤖 指定模型不可用${err?.requestedModel ? `（${err.requestedModel}）` : ''}`
              : code === 'EMPTY_RESPONSE'
                ? '⚠️ 模型返回了空响应（已自动尝试非流式兜底）'
                : code === 'STREAM_ERROR'
                  ? '⚠️ 模型流式响应报错'
                  : '⚠️ 本次模型调用未完成';

    return `
      <div style="margin-top:8px;padding:13px 15px;border-radius:10px;background:var(--af-surface);border:1px solid var(--af-amber-border);display:flex;flex-direction:column;gap:8px;">
        <div style="font-size:13.5px;font-weight:720;color:var(--af-amber);">
          ${escapeHtml(titleText)}
        </div>
        <div style="font-size:13px;color:var(--af-ink-2);line-height:1.55;">
          ${escapeHtml(err?.message || '请检查账号授权或兼容 API 配置后重试。')}
        </div>
        <div style="display:flex;align-items:center;flex-wrap:wrap;gap:8px;">
          ${
            isAuthIssue
              ? `
                <button type="button" class="af-btn af-btn-primary af-btn-xs" data-res-action="sso-login">🔑 一键登录从简账号</button>
                <button type="button" class="af-btn af-btn-secondary af-btn-xs" data-res-action="open-account">⚙️ 打开兼容 API 配置</button>
              `
              : ''
          }
          ${
            isQuota
              ? `
                <a class="af-btn af-btn-primary af-btn-xs" href="${escapeHtml(err?.rechargeUrl || buildCongjianUrl('research_quota'))}" target="_blank" rel="noopener noreferrer">前往从简补充额度 ↗</a>
                <button type="button" class="af-btn af-btn-secondary af-btn-xs" data-res-action="open-account">切换兼容 API</button>
              `
              : ''
          }
          ${
            isModelOrStreamIssue
              ? `
                <button type="button" class="af-btn af-btn-primary af-btn-xs" data-res-action="retry-default-model">🔄 用平台默认模型重试</button>
                <button type="button" class="af-btn af-btn-secondary af-btn-xs" data-res-action="retry-last-prompt">🔁 重试上一问</button>
                <button type="button" class="af-btn af-btn-ghost af-btn-xs" data-res-action="open-account">⚙️ 切换模型与通道</button>
              `
              : ''
          }
          ${
            !isAuthIssue && !isQuota && !isModelOrStreamIssue
              ? `
                <button type="button" class="af-btn af-btn-primary af-btn-xs" data-res-action="retry-last-prompt">🔁 重试上一问</button>
                <button type="button" class="af-btn af-btn-secondary af-btn-xs" data-res-action="open-account">⚙️ 切换模型与通道</button>
              `
              : ''
          }
        </div>
      </div>
    `;
  }

  function renderMessageBubble(msg, idx) {
    const isUser = msg.role === 'user';
    const isLastStreaming = state.streaming && idx === state.messages.length - 1 && !isUser;

    if (isUser) {
      return `
        <article class="af-chat-msg user" data-msg-id="${escapeHtml(msg.id)}">
          <div style="font-size:11.5px;color:var(--af-ink-3);display:flex;gap:8px;">
            <span>研究者提问</span>
            <span class="tabular-nums">${escapeHtml(formatDateShort(msg.createdAt))}</span>
          </div>
          <div class="af-chat-bubble">${renderInlineMathText(msg.content)}</div>
        </article>
      `;
    }

    const modeObj = getModeById(msg.mode || state.mode);
    const cleanedMsgContent = msg.content ? parseCoachMetaAndClean(msg.content).cleanText : '';
    const reasoningText = String(msg.reasoning || '');
    const hasReasoning = reasoningText.length > 0;
    const isReasoningOnly = !isLastStreaming && Boolean(msg.reasoningOnly || (!cleanedMsgContent && hasReasoning && !msg.error));
    const thinkOpen = isReasoningOnly || (isLastStreaming && hasReasoning && !cleanedMsgContent);

    const renderedBodyHtml = cleanedMsgContent
      ? (msg.mode === 'socratic' || /\[(OK|GAP|FALLACY)/.test(cleanedMsgContent))
        ? highlightAuditTagsHtml(renderMarkdownMath(cleanedMsgContent))
        : renderMarkdownMath(cleanedMsgContent)
      : '';

    const streamingBadgeText =
      isLastStreaming && hasReasoning && !cleanedMsgContent
        ? '🧠 正在深度思考推演…'
        : '正在推演物理方程…';

    return `
      <article class="af-chat-msg assistant" data-msg-id="${escapeHtml(msg.id)}">
        <div style="width:100%;display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">
          <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
            <span style="font-size:12px;font-weight:700;color:var(--af-ink-2);">${modeObj.icon} QuantaForge AI · ${escapeHtml(modeObj.shortName)}</span>
            ${msg.model ? `<span class="af-badge af-badge-mono" style="padding:1px 6px;font-size:11px;">${escapeHtml(msg.model)}</span>` : ''}
            ${isLastStreaming ? `<span class="af-badge af-badge-accent" style="padding:1px 7px;font-size:11px;" data-msg-stream-badge="${escapeHtml(msg.id)}">${streamingBadgeText}</span>` : ''}
          </div>
          <span class="tabular-nums" style="font-size:11.5px;color:var(--af-ink-3);">${escapeHtml(formatDateShort(msg.createdAt))}</span>
        </div>

        <div class="af-chat-bubble">
          <details class="af-think-box" data-msg-think-box="${escapeHtml(msg.id)}" ${thinkOpen ? 'open' : ''} ${hasReasoning ? '' : 'hidden'}>
            <summary class="af-think-summary" data-msg-think-summary="${escapeHtml(msg.id)}">
              <span>${isLastStreaming && !cleanedMsgContent ? '🧠 正在深度思考推演…' : `🧠 深度思考推演（${reasoningText.length} 字）`}</span>
            </summary>
            <div class="af-think-body" data-msg-think-body="${escapeHtml(msg.id)}">${hasReasoning ? renderMarkdownMath(reasoningText) : ''}</div>
          </details>

          <div class="af-md-body" data-msg-content="${escapeHtml(msg.id)}">
            ${
              renderedBodyHtml
                ? renderedBodyHtml
                : isLastStreaming
                  ? `<span style="color:var(--af-ink-3);">${hasReasoning ? '🧠 正在深度思考推演，完成后将输出正式推导…' : '正在构建物理图像与严密方程推导…'}</span>`
                  : ''
            }
          </div>

          ${
            isReasoningOnly
              ? `
            <div class="af-reasoning-notice">
              <div style="font-size:12.5px;color:var(--af-ink-2);line-height:1.5;">
                ⚡ 模型已完成深度思考推演${msg.finishReason ? `（finish_reason: <code>${escapeHtml(msg.finishReason)}</code>）` : ''}，但尚未输出正式正文结论。可一键续写正文或切换模型重试：
              </div>
              <div style="display:flex;align-items:center;flex-wrap:wrap;gap:8px;">
                <button type="button" class="af-btn af-btn-primary af-btn-xs" data-res-action="continue-from-reasoning" data-msg-id="${escapeHtml(msg.id)}">✨ 基于思考继续输出正文</button>
                <button type="button" class="af-btn af-btn-secondary af-btn-xs" data-res-action="retry-open-model">⚙️ 切换模型重试</button>
              </div>
            </div>
          `
              : ''
          }

          ${msg.error ? renderErrorCard(msg.error) : ''}
        </div>

        ${
          !isLastStreaming && (cleanedMsgContent || hasReasoning)
            ? `
          <div class="af-chat-msg-actions">
            <button type="button" class="af-btn af-btn-ghost af-btn-xs" data-res-copy-msg="${escapeHtml(msg.id)}">
              📋 复制 Markdown
            </button>
            <button type="button" class="af-btn af-btn-secondary af-btn-xs" data-res-save-msg="${escapeHtml(msg.id)}">
              📌 沉淀为云端科研笔记 (SQLite)
            </button>
          </div>
        `
            : ''
        }
      </article>
    `;
  }

  function renderNotesSidebar() {
    const allNotes = Array.isArray(store.getState()?.notes) ? store.getState().notes : [];
    const q = state.noteSearch.trim().toLowerCase();
    const filtered = q
      ? allNotes.filter((n) => {
          const modeName = getModeById(n.mode).name;
          return (
            String(n.title || '').toLowerCase().includes(q) ||
            String(n.content || '').toLowerCase().includes(q) ||
            modeName.toLowerCase().includes(q)
          );
        })
      : allNotes;

    const selectedNote = state.selectedNoteId
      ? allNotes.find((n) => String(n.id) === String(state.selectedNoteId))
      : null;

    return `
      <aside class="af-notes-panel" aria-label="物理科研笔记归档栏">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
          <div>
            <div class="af-wb-label">PHYSICS RESEARCH NOTES · SQLITE</div>
            <h2 style="margin:3px 0 0;font-size:15.5px;font-weight:750;">
              科研笔记归档 <span class="tabular-nums" style="color:var(--af-ink-3);font-weight:600;">(${allNotes.length})</span>
            </h2>
          </div>
        </div>

        <div class="af-search-wrap" style="max-width:none;min-width:0;">
          <span class="af-search-icon" aria-hidden="true">⌕</span>
          <input
            type="search"
            class="af-input"
            placeholder="检索笔记标题、物理方程或模式…"
            value="${escapeHtml(state.noteSearch)}"
            data-res-note-search
          />
        </div>

        ${
          selectedNote
            ? `
          <div style="display:flex;flex-direction:column;gap:10px;min-width:0;">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;flex-wrap:wrap;">
              <button type="button" class="af-btn af-btn-ghost af-btn-xs" data-res-note-back>← 返回列表</button>
              <div style="display:flex;align-items:center;gap:4px;">
                <button type="button" class="af-btn af-btn-secondary af-btn-xs" data-res-note-export="${escapeHtml(selectedNote.id)}">⬇️ 导出 .md</button>
                <button type="button" class="af-btn af-btn-danger af-btn-xs" data-res-note-delete="${escapeHtml(selectedNote.id)}">删除</button>
              </div>
            </div>

            <div style="font-size:14.5px;font-weight:740;color:var(--af-ink);line-height:1.35;">
              ${escapeHtml(selectedNote.title)}
            </div>

            <div style="display:flex;align-items:center;flex-wrap:wrap;gap:6px;">
              <span class="af-badge af-badge-accent">${escapeHtml(getModeById(selectedNote.mode).shortName)}</span>
              ${
                selectedNote.topicId && topicMap.get(selectedNote.topicId)
                  ? `<span class="af-badge af-badge-mono">${escapeHtml(topicMap.get(selectedNote.topicId).code)}</span>`
                  : ''
              }
              <span class="tabular-nums" style="font-size:11.5px;color:var(--af-ink-3);">${escapeHtml(formatDateShort(selectedNote.createdAt))}</span>
            </div>

            <div class="af-md-body" style="max-height:380px;overflow-y:auto;padding:12px;border-radius:10px;background:var(--af-surface-2);border:1px solid var(--af-border);font-size:13.5px;">
              ${renderMarkdownMath(selectedNote.content)}
            </div>

            <button type="button" class="af-btn af-btn-secondary af-btn-xs" data-res-note-reask="${escapeHtml(selectedNote.id)}">
              🔬 载入此笔记继续追问
            </button>
          </div>
        `
            : filtered.length === 0
              ? `
          <div class="af-empty" style="padding:24px 14px;">
            <p style="margin:0 0 6px;font-weight:680;color:var(--af-ink);">
              ${allNotes.length === 0 ? '尚无物理科研笔记' : '未检索到匹配笔记'}
            </p>
            <p style="margin:0;font-size:12.5px;color:var(--af-ink-2);">
              ${
                allNotes.length === 0
                  ? '完成任意 AI 物理推演后点击「📌 沉淀为云端科研笔记」，自动同步 SQLite 并支持一键导出 .md。'
                  : '尝试更换或清空检索关键词。'
              }
            </p>
          </div>
        `
              : `
          <div class="af-notes-list">
            ${filtered
              .map((note) => {
                const modeInfo = getModeById(note.mode);
                const topic = note.topicId ? topicMap.get(note.topicId) : null;
                const snippet = String(note.content || '')
                  .replace(/[#>*`$]/g, ' ')
                  .replace(/\s+/g, ' ')
                  .trim()
                  .slice(0, 76);
                return `
                  <article class="af-note-item" data-res-note-open="${escapeHtml(note.id)}">
                    <div class="af-note-meta">
                      <span>${modeInfo.icon} ${escapeHtml(modeInfo.shortName)}${topic ? ` · ${escapeHtml(topic.code)}` : ''}</span>
                      <span class="tabular-nums">${escapeHtml(formatDateShort(note.createdAt))}</span>
                    </div>
                    <div class="af-note-title">${escapeHtml(note.title || '未命名物理科研笔记')}</div>
                    <div style="font-size:12px;color:var(--af-ink-2);line-height:1.45;">
                      ${escapeHtml(snippet)}${snippet.length >= 76 ? '…' : ''}
                    </div>
                    <div style="display:flex;align-items:center;justify-content:flex-end;gap:4px;margin-top:2px;">
                      <button type="button" class="af-btn af-btn-ghost af-btn-xs" data-res-note-export="${escapeHtml(note.id)}" title="导出 .md">⬇️ .md</button>
                      <button type="button" class="af-btn af-btn-ghost af-btn-xs" style="color:var(--af-crimson);" data-res-note-delete="${escapeHtml(note.id)}" title="删除笔记">删除</button>
                    </div>
                  </article>
                `;
              })
              .join('')}
          </div>
        `
        }
      </aside>
    `;
  }

  function render(params = {}) {
    if (params && typeof params === 'object') {
      const requestedMode = params.suggestedMode || params.mode;
      if (requestedMode && RESEARCH_MODES.some((m) => m.id === requestedMode)) {
        state.mode = requestedMode;
      }
      if (params.context) {
        injectContext(params.context, { skipRender: true });
      }
    }

    const activeMode = getModeById(state.mode);
    const isSocratic = state.mode === 'socratic';
    const socSession = isSocratic ? ensureSocraticSession(false) : null;

    rootEl.innerHTML = `
      <div class="af-page">
        <header class="af-page-head">
          <div>
            <div class="af-eyebrow" style="margin-bottom:10px;">QUANTAFORGE V3.0 RESEARCH STUDIO · AI 物理科研台</div>
            <h1 class="af-page-title">物理图像、方程推导、跨尺度建模、实验审计与苏格拉底教练</h1>
            <p class="af-page-sub">携站内专题五维骨架、仿真 POE 误差快照、物理史脉、科技案例或道场错题一键注入上下文，支持防剧透苏格拉底反问、草稿逐行审计与云端科研笔记沉淀。</p>
          </div>
        </header>

        <!-- Channel Status Bar -->
        ${renderChannelBar()}

        <!-- 5 Physics Research Deepening Modes -->
        <div class="af-res-modes" style="grid-template-columns:repeat(auto-fit,minmax(195px,1fr));" role="tablist" aria-label="五大物理科研深化模式">
          ${RESEARCH_MODES.map(
            (m) => `
            <button type="button" role="tab" class="af-res-mode-btn ${state.mode === m.id ? 'active' : ''}"
              aria-selected="${state.mode === m.id}" data-res-mode="${escapeHtml(m.id)}">
              <span class="af-res-mode-title">${m.icon} ${escapeHtml(m.name)}${m.badge ? ` <span class="fp-tier-badge" style="margin-left:4px;">${escapeHtml(m.badge)}</span>` : ''}</span>
              <span class="af-res-mode-desc">${escapeHtml(m.desc)}</span>
            </button>
          `
          ).join('')}
        </div>

        <!-- Main Workspace Layout: Stream Chat + Notes Archive Sidebar -->
        <div class="af-res-layout">
          <section class="af-chat-panel" aria-label="AI 物理科研流式对话区">
            ${isSocratic ? '<div data-socratic-header-host></div>' : ''}
            ${
              isSocratic && socSession?.draftAuditMode
                ? `
              <div class="fp-draft-audit-box" style="margin-bottom:10px;">
                <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">
                  <strong style="font-size:12.5px;color:var(--af-ink);">📝 物理推导 / 量纲草稿逐行审计（每行一步，AI 仅标记 [OK]/[GAP]/[FALLACY]）</strong>
                  <button type="button" class="af-btn af-btn-primary af-btn-xs" data-res-action="submit-draft-audit" ${state.streaming ? 'disabled' : ''}>🔍 提交草稿逐行审计</button>
                </div>
                <textarea
                  class="fp-draft-textarea"
                  placeholder="粘贴你的物理推导或量纲分析步骤，每行一步，例如：&#10;L1: 由能量守恒得 1/2 m v^2 = G M m / R&#10;L2: 代入光子静质量 m=0，推出黑洞逃逸半径 R=0..."
                  data-res-draft-audit-input
                  ${state.streaming ? 'disabled' : ''}
                >${escapeHtml(state.draftAuditText)}</textarea>
              </div>
            `
                : ''
            }
            ${renderContextCapsule()}

            <div class="af-chat-stream" data-res-stream>
              ${
                state.messages.length === 0
                  ? `
                <div style="margin:auto 0;padding:18px 8px;display:flex;flex-direction:column;align-items:center;text-align:center;gap:12px;">
                  <div style="font-size:32px;line-height:1;">${activeMode.icon}</div>
                  <h3 style="margin:0;font-size:17px;font-weight:760;color:var(--af-ink);">${escapeHtml(activeMode.name)}</h3>
                  <p style="margin:0;max-width:54ch;font-size:13.5px;color:var(--af-ink-2);line-height:1.6;">
                    ${
                      isSocratic
                        ? '防剧透苏格拉底推演模式已就绪：AI 将按 S0→S4 五态反问引导你自主推演，也可粘贴推导草稿做逐行审计，或随时点击「解锁完整解析」。'
                        : '支持逐字 SSE 流式输出与标准 LaTeX 物理公式实时渲染。点击下方物理学示例问题即刻推演，或直接输入你的物理课题与推导草稿。'
                    }
                  </p>
                  <div style="width:100%;max-width:680px;display:flex;flex-direction:column;gap:8px;margin-top:6px;">
                    ${activeMode.starters
                      .map(
                        (s) => `
                      <button type="button" class="af-card af-card-interactive" style="text-align:left;padding:11px 14px;display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:13.5px;color:var(--af-ink);" data-res-quick-prompt="${escapeHtml(s)}">
                        <span>${escapeHtml(s)}</span>
                        <span style="color:var(--af-accent);font-weight:700;flex-shrink:0;">→</span>
                      </button>
                    `
                      )
                      .join('')}
                  </div>
                </div>
              `
                  : state.messages.map((m, i) => renderMessageBubble(m, i)).join('')
              }
            </div>

            <div class="af-chat-composer">
              <textarea
                class="af-textarea"
                rows="3"
                placeholder="${
                  isSocratic
                    ? '先写下你的物理直觉猜想、量纲估计或下一步思路…（Enter 发送，Shift+Enter 换行）'
                    : '输入物理定律、拉格朗日量推导、跨尺度建模课题或实验误差预算问题…（Enter 发送，Shift+Enter 换行）'
                }"
                data-res-input
                ${state.streaming ? 'disabled' : ''}
              >${escapeHtml(state.draft)}</textarea>

              <div class="af-chat-composer-bar">
                <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;min-width:0;">
                  ${renderModelPicker({ compact: true })}
                  <button type="button" class="af-btn af-btn-ghost af-btn-xs" data-res-action="clear-chat" ${state.messages.length === 0 || state.streaming ? 'disabled' : ''}>
                    🗑️ 清空对话
                  </button>
                  <button type="button" class="af-btn af-btn-ghost af-btn-xs" data-res-action="save-thread" ${state.messages.length === 0 || state.streaming ? 'disabled' : ''}>
                    📌 ${isSocratic && socSession?.stage === 'S4_SYNTHESIZE' ? '结案沉淀云端笔记' : '存整段为笔记'}
                  </button>
                </div>

                <div style="display:flex;align-items:center;gap:8px;">
                  ${
                    state.streaming
                      ? `<button type="button" class="af-btn af-btn-danger af-btn-sm" data-res-action="stop-stream">⏹ 停止生成</button>`
                      : `<button type="button" class="af-btn af-btn-primary af-btn-sm" data-res-action="send-prompt">${isSocratic ? '提交推演回应 →' : '发送物理推演 →'}</button>`
                  }
                </div>
              </div>
            </div>
          </section>

          ${renderNotesSidebar()}
        </div>
      </div>
    `;

    if (isSocratic && socSession) {
      const headerHost = rootEl.querySelector('[data-socratic-header-host]');
      if (headerHost) {
        renderSocraticHeader(socSession, {
          containerEl: headerHost,
          onHint: (level) => {
            nav?.toast?.(`已将苏格拉底脚手架提示升级至 ${level}/${socSession.maxHintLevel} 级。`, 'info');
            render();
          },
          onToggleDraftAudit: (enabled) => {
            if (enabled) {
              nav?.toast?.('已开启「推导草稿逐行审计」模式（S3），粘贴草稿后点击提交即可逐行标检。', 'info');
            }
            render();
          },
          onUnlockReveal: () => {
            nav?.toast?.('已解锁防剧透锁（S4 收敛结案），可获取规范 LaTeX 完整解析并沉淀笔记。', 'success');
            render();
            if (!state.streaming && getAiChannelState().ready && (state.messages.length > 0 || state.context)) {
              sendPrompt('我已独立思考并手动解锁完整解析，请按 S4_SYNTHESIZE 给出完整规范的 LaTeX 推导与 2 条第一性原理要点总结。');
            }
          },
        });
      }
    }

    scrollStreamToBottom();
    ensureCatalogSyncedInBackground();
  }

  function scrollStreamToBottom() {
    const streamEl = rootEl.querySelector('[data-res-stream]');
    if (streamEl) {
      streamEl.scrollTop = streamEl.scrollHeight;
    }
  }

  function updateStreamingMessageDom(msgId, rawFullText, rawFullReasoning = '') {
    if (state.rafPending) return;
    state.rafPending = true;
    requestAnimationFrame(() => {
      state.rafPending = false;
      const escId = CSS.escape(msgId);
      const thinkBox = rootEl.querySelector(`[data-msg-think-box="${escId}"]`);
      const thinkSummary = rootEl.querySelector(`[data-msg-think-summary="${escId}"]`);
      const thinkBody = rootEl.querySelector(`[data-msg-think-body="${escId}"]`);
      const streamBadge = rootEl.querySelector(`[data-msg-stream-badge="${escId}"]`);
      const bodyEl = rootEl.querySelector(`[data-msg-content="${escId}"]`);

      const { cleanText } = parseCoachMetaAndClean(rawFullText || '');
      const hasReasoning = Boolean(rawFullReasoning && rawFullReasoning.length > 0);

      if (thinkBox && hasReasoning) {
        thinkBox.hidden = false;
        if (!cleanText) {
          thinkBox.open = true;
        }
        if (thinkSummary) {
          thinkSummary.textContent = cleanText
            ? `🧠 深度思考推演（${rawFullReasoning.length} 字）`
            : `🧠 正在深度思考推演…（${rawFullReasoning.length} 字）`;
        }
        if (thinkBody) {
          thinkBody.innerHTML = renderMarkdownMath(rawFullReasoning);
        }
      }

      if (streamBadge) {
        streamBadge.textContent =
          hasReasoning && !cleanText ? '🧠 正在深度思考推演…' : '正在推演物理方程…';
      }

      if (bodyEl) {
        if (cleanText) {
          const rendered = renderMarkdownMath(cleanText);
          bodyEl.innerHTML =
            state.mode === 'socratic' || /\[(OK|GAP|FALLACY)/.test(cleanText)
              ? highlightAuditTagsHtml(rendered)
              : rendered;
        } else if (hasReasoning) {
          bodyEl.innerHTML =
            '<span style="color:var(--af-ink-3);">🧠 正在深度思考推演，完成后将输出正式推导…</span>';
        }
        scrollStreamToBottom();
      }
    });
  }

  async function sendPrompt(rawText, { overrideModel, overrideChannel } = {}) {
    const text = String(rawText ?? state.draft ?? '').trim();
    if (!text || state.streaming) return;

    state.draft = '';
    const userMsg = {
      id: `u_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      role: 'user',
      content: text,
      createdAt: new Date().toISOString(),
    };
    const assistantMsg = {
      id: `a_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      role: 'assistant',
      mode: state.mode,
      content: '',
      reasoning: '',
      reasoningOnly: false,
      finishReason: '',
      model: '',
      channel: '',
      createdAt: new Date().toISOString(),
      error: null,
    };

    state.messages.push(userMsg, assistantMsg);
    state.streaming = true;
    state.abortController = new AbortController();
    render();

    const modeObj = getModeById(state.mode);
    const historyWindow = state.messages
      .slice(0, -1)
      .filter((m) => (m.content || m.reasoning) && !m.error)
      .slice(-10)
      .map((m) => ({
        role: m.role,
        content:
          m.content ||
          (m.reasoning ? `【前序深度思考草稿】\n${String(m.reasoning).slice(0, 2000)}` : ''),
      }));

    const apiMessages = [{ role: 'system', content: buildSystemPrompt() }, ...historyWindow];

    try {
      let rawFullOutput = '';
      let rawFullReasoning = '';
      const result = await callPlatformAiStream({
        messages: apiMessages,
        temperature: modeObj.temperature,
        model: overrideModel,
        channel: overrideChannel,
        action: `research_${state.mode}`,
        topicId: state.context?.topicId || '',
        signal: state.abortController.signal,
        onDelta: (_delta, fullText) => {
          rawFullOutput = fullText;
          const parsedStream = parseCoachMetaAndClean(fullText);
          assistantMsg.content = parsedStream.cleanText;
          updateStreamingMessageDom(assistantMsg.id, fullText, rawFullReasoning);
        },
        onReasoning: (_rDelta, fullReasoning) => {
          rawFullReasoning = fullReasoning;
          assistantMsg.reasoning = fullReasoning;
          updateStreamingMessageDom(assistantMsg.id, rawFullOutput, fullReasoning);
        },
        onDone: (res) => {
          assistantMsg.model = res?.model || '';
          assistantMsg.channel = res?.channel || '';
          assistantMsg.finishReason = res?.finishReason || '';
          assistantMsg.reasoningOnly = Boolean(res?.reasoningOnly);
        },
      });
      const finalRaw = result?.text ?? rawFullOutput ?? assistantMsg.content ?? '';
      const finalParsed = parseCoachMetaAndClean(finalRaw);
      assistantMsg.content = finalParsed.cleanText;
      assistantMsg.reasoning = result?.reasoning || rawFullReasoning || assistantMsg.reasoning || '';
      assistantMsg.reasoningOnly = Boolean(
        result?.reasoningOnly || (!assistantMsg.content && assistantMsg.reasoning)
      );
      assistantMsg.finishReason = result?.finishReason || assistantMsg.finishReason || '';
      assistantMsg.model = result?.model || assistantMsg.model;
      assistantMsg.channel = result?.channel || assistantMsg.channel;

      if (state.mode === 'socratic' && assistantMsg.content) {
        advanceSocraticSession(ensureSocraticSession(false), finalParsed.meta);
      }

      if (typeof store.addAiHistory === 'function') {
        const historyMessages = state.messages
          .filter((m) => (m.content || m.reasoning) && !m.error)
          .slice(-12)
          .map((m) => ({ role: m.role, content: m.content || m.reasoning }));
        store.addAiHistory({
          mode: state.mode,
          topicId: state.context?.topicId || '',
          title: state.context?.title || text.slice(0, 60),
          contextLabel: state.context?.title || text.slice(0, 60),
          model: assistantMsg.model,
          messages: historyMessages,
        });
      }
    } catch (err) {
      if (err instanceof PlatformAiError && err.code === 'ABORTED') {
        if (!assistantMsg.content && !assistantMsg.reasoning) {
          assistantMsg.content = '*（已手动停止本次物理推演生成）*';
        }
        nav?.toast?.('已停止 AI 推演生成。', 'info');
      } else {
        assistantMsg.error = {
          code: err?.code || 'AI_ERROR',
          message: err?.message || '模型请求未能完成，请检查网络或接口配置。',
          rechargeUrl: err?.rechargeUrl || '',
          requestedModel: err?.requestedModel || '',
          model: err?.model || '',
          finishReason: err?.finishReason || '',
        };
        if (err?.code === 'AUTH_EXPIRED') {
          window.dispatchEvent(new CustomEvent('quantaforge:authchange'));
        }
      }
    } finally {
      state.streaming = false;
      state.abortController = null;
      render();
    }
  }

  function stopStreaming() {
    if (state.abortController) {
      state.abortController.abort();
    }
  }

  async function persistNote(notePayload) {
    const saveFn = store.saveNote || store.saveResearchNote;
    if (typeof saveFn !== 'function') {
      throw new Error('当前存储层未实现笔记保存接口');
    }
    return saveFn.call(store, notePayload);
  }

  async function removeNote(id) {
    const delFn = store.deleteNote || store.deleteResearchNote;
    if (typeof delFn === 'function') {
      return delFn.call(store, id);
    }
  }

  async function saveMessageAsNote(msgId) {
    const idx = state.messages.findIndex((m) => m.id === msgId);
    if (idx === -1) return;
    const target = state.messages[idx];
    const prevUser = idx > 0 && state.messages[idx - 1].role === 'user' ? state.messages[idx - 1] : null;

    const modeObj = getModeById(target.mode || state.mode);
    const titleBase =
      state.context?.title ||
      (prevUser ? prevUser.content.replace(/\s+/g, ' ').slice(0, 34) : modeObj.name);
    const title = `${modeObj.shortName} · ${titleBase}`;

    const bodyText = target.content || target.reasoning || '';
    const content = [prevUser ? `> **研究提问**：${prevUser.content}\n` : '', bodyText]
      .filter(Boolean)
      .join('\n');

    try {
      const saved = await persistNote({
        title,
        topicId: state.context?.topicId || '',
        mode: target.mode || state.mode,
        content,
      });
      state.selectedNoteId = saved?.id ?? null;
      nav?.refreshIndicators?.();
      nav?.toast?.('已沉淀为物理科研笔记并同步至云端 SQLite！', 'success');
      render();
    } catch (err) {
      nav?.toast?.(`保存笔记失败：${err?.message || '请稍后重试'}`, 'error');
    }
  }

  async function saveWholeThreadAsNote() {
    const validMsgs = state.messages.filter((m) => m.content && !m.error);
    if (validMsgs.length === 0) return;

    const modeObj = getModeById(state.mode);
    const firstUser = validMsgs.find((m) => m.role === 'user');
    const title = `${modeObj.shortName}对话 · ${
      state.context?.title || (firstUser ? firstUser.content.slice(0, 28) : '物理科研推演记录')
    }`;

    const content = validMsgs
      .map((m) => (m.role === 'user' ? `### 提问\n${m.content}` : `### AI 物理推演分析\n${m.content}`))
      .join('\n\n---\n\n');

    try {
      const saved = await persistNote({
        title,
        topicId: state.context?.topicId || '',
        mode: state.mode,
        content,
      });
      state.selectedNoteId = saved?.id ?? null;
      nav?.refreshIndicators?.();
      nav?.toast?.('整段物理科研对话已归档至云端 SQLite！', 'success');
      render();
    } catch (err) {
      nav?.toast?.(`归档失败：${err?.message || '请稍后重试'}`, 'error');
    }
  }

  function exportNoteMarkdown(noteId) {
    const allNotes = store.getState()?.notes || [];
    const note = allNotes.find((n) => String(n.id) === String(noteId));
    if (!note) return;

    const modeObj = getModeById(note.mode);
    const topic = note.topicId ? topicMap.get(note.topicId) : null;
    const md = [
      `# ${note.title || 'QuantaForge 物理科研笔记'}`,
      '',
      `- 平台：格物天枢 · QuantaForge`,
      `- 模式：${modeObj.name}`,
      topic ? `- 关联物理专题：${topic.code} ${topic.title}` : '',
      `- 记录时间：${note.createdAt || new Date().toISOString()}`,
      '',
      '---',
      '',
      note.content || '',
      '',
    ]
      .filter((line) => line !== '')
      .join('\n');

    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const safeName = String(note.title || 'quantaforge-note')
      .replace(/[\\/:*?"<>|]/g, '_')
      .slice(0, 48);
    a.href = url;
    a.download = `${safeName}.md`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    nav?.toast?.('已导出 Markdown 物理科研笔记文件 (.md)。', 'success');
  }

  async function copyText(text) {
    try {
      await navigator.clipboard.writeText(text);
      nav?.toast?.('已复制 Markdown 原文（含 LaTeX 物理公式）。', 'success');
    } catch {
      nav?.toast?.('剪贴板写入受限，请手动选中复制。', 'warning');
    }
  }

  function injectContext(payload = {}, { skipRender = false } = {}) {
    if (!payload || typeof payload !== 'object') return;
    const requestedMode = payload.forceSocratic
      ? 'socratic'
      : payload.suggestedMode || payload.mode;
    if (requestedMode && RESEARCH_MODES.some((m) => m.id === requestedMode)) {
      state.mode = requestedMode;
    }

    const resolvedTopicId =
      payload.topicId || (payload.sourceType === 'topic' ? payload.sourceId : '') || '';
    const topic = resolvedTopicId ? topicMap.get(resolvedTopicId) : null;
    const pillar = topic ? pillarMap.get(topic.pillarId) : null;
    const rawSuggestions = Array.isArray(payload.quickPrompts)
      ? payload.quickPrompts
      : Array.isArray(payload.suggestions)
        ? payload.suggestions
        : null;

    const simSnapshot = payload.simSnapshot || payload.labSnapshot || null;
    const mistakeSnapshot = payload.mistakeSnapshot || null;
    const firstPrinciples = payload.firstPrinciples || payload.fpContext || topic?.firstPrinciples || null;

    let inferredSource = payload.sourceType || '';
    if (!inferredSource) {
      if (simSnapshot) inferredSource = 'lab_poe';
      else if (mistakeSnapshot) inferredSource = 'dojo';
      else if (String(payload.subtitle || '').includes('史')) inferredSource = 'history';
      else if (requestedMode === 'modeling') inferredSource = 'case';
      else if (topic) inferredSource = 'topic';
      else inferredSource = 'custom';
    }

    state.context = {
      sourceType: inferredSource,
      sourceId: payload.sourceId || resolvedTopicId,
      topicId: resolvedTopicId,
      pillarId: payload.pillarId || topic?.pillarId || '',
      title: payload.title || topic?.title || '站内物理研读上下文',
      subtitle: payload.subtitle || (pillar ? `${pillar.shortName} · ${topic?.code || ''}` : ''),
      summary: payload.summary || topic?.intuition || '',
      formulaLatex: payload.formulaLatex || topic?.formulaLatex || '',
      firstPrinciples,
      simSnapshot,
      mistakeSnapshot,
      suggestions: rawSuggestions,
    };

    state.socraticSession = createSocraticSession(state.context);

    if (payload.prompt) {
      state.draft = payload.prompt;
    }

    if (!skipRender) {
      render();
      const inputEl = rootEl.querySelector('[data-res-input]');
      if (inputEl && !state.streaming) {
        inputEl.focus();
      }
      if (payload.autoSend && payload.prompt && getAiChannelState().ready) {
        sendPrompt(payload.prompt);
      }
    }
  }

  function refreshAuthUi() {
    if (state.streaming) {
      const bar = rootEl.querySelector('[data-res-channel-bar]');
      if (bar) {
        const tmp = document.createElement('div');
        tmp.innerHTML = renderChannelBar();
        if (tmp.firstElementChild) bar.replaceWith(tmp.firstElementChild);
      }
      return;
    }
    if (rootEl.classList.contains('active')) {
      render();
    }
  }

  function applyCustomModelId(rawId) {
    const clean = String(rawId || '').trim();
    const ch = getAiChannelState();
    state.editingCustomModel = false;
    state.customModelDraft = '';

    if (ch.channel === 'custom') {
      if (!clean) {
        nav?.toast?.('兼容 API 模型名称不能为空。', 'warning');
        render();
        return;
      }
      const nextCustom = saveCustomAiConfig({ ...ch.custom, model: clean });
      const prefs = getAiModelPrefs();
      const nextList = [clean, ...(prefs.customModels || []).filter((m) => m !== clean)];
      saveAiModelPrefs({ preferredChannel: 'custom', customModels: nextList });
      window.dispatchEvent(new CustomEvent('quantaforge:authchange'));
      nav?.toast?.(`已切换兼容 API 模型：${nextCustom.model}`, 'success');
    } else {
      saveAiModelPrefs({
        preferredChannel: ch.custom?.configured ? 'sso' : 'auto',
        ssoModel: clean,
      });
      window.dispatchEvent(new CustomEvent('quantaforge:authchange'));
      nav?.toast?.(
        clean ? `已指定从简平台模型：${clean}` : '已恢复从简平台默认模型（自动路由）',
        'success'
      );
    }
    render();
  }

  function findLastUserPrompt() {
    for (let i = state.messages.length - 1; i >= 0; i -= 1) {
      if (state.messages[i]?.role === 'user' && state.messages[i]?.content) {
        return state.messages[i].content;
      }
    }
    return '';
  }

  function popTrailingFailedPair() {
    if (
      state.messages.length >= 2 &&
      state.messages[state.messages.length - 1]?.role === 'assistant' &&
      state.messages[state.messages.length - 1]?.error &&
      state.messages[state.messages.length - 2]?.role === 'user'
    ) {
      state.messages.splice(state.messages.length - 2, 2);
    }
  }

  // ==================== EVENT LISTENERS ====================

  rootEl.addEventListener('change', (e) => {
    if (e.target.matches('[data-res-model-select]')) {
      const val = String(e.target.value || '');
      if (val === '__custom_input__') {
        const ch = getAiChannelState();
        state.editingCustomModel = true;
        state.customModelDraft =
          ch.channel === 'custom' ? ch.custom?.model || '' : ch.prefs?.ssoModel || '';
        render();
        const inp = rootEl.querySelector('[data-res-custom-model-input]');
        if (inp) inp.focus();
        return;
      }
      if (val.startsWith('sso:')) {
        const modelId = val.slice(4).trim();
        const ch = getAiChannelState();
        state.editingCustomModel = false;
        saveAiModelPrefs({
          preferredChannel: ch.custom?.configured ? 'sso' : 'auto',
          ssoModel: modelId,
        });
        window.dispatchEvent(new CustomEvent('quantaforge:authchange'));
        nav?.toast?.(
          modelId ? `已切换至从简平台模型：${modelId}` : '已切换至从简平台默认模型（自动路由）',
          'success'
        );
        render();
        return;
      }
      if (val.startsWith('custom:')) {
        const modelId = val.slice(7).trim();
        const ch = getAiChannelState();
        state.editingCustomModel = false;
        if (ch.custom?.configured && modelId) {
          saveCustomAiConfig({ ...ch.custom, model: modelId });
          saveAiModelPrefs({ preferredChannel: 'custom' });
          window.dispatchEvent(new CustomEvent('quantaforge:authchange'));
          nav?.toast?.(`已切换至兼容 API 模型：${modelId}`, 'success');
          render();
        }
      }
    }
  });

  rootEl.addEventListener('click', async (e) => {
    const modeBtn = e.target.closest('[data-res-mode]');
    if (modeBtn) {
      const nextMode = modeBtn.dataset.resMode;
      if (nextMode !== state.mode) {
        state.mode = nextMode;
        render();
      }
      return;
    }

    const quickBtn = e.target.closest('[data-res-quick-prompt]');
    if (quickBtn) {
      const prompt = quickBtn.dataset.resQuickPrompt;
      if (prompt) sendPrompt(prompt);
      return;
    }

    const openTopicBtn = e.target.closest('[data-res-open-topic]');
    if (openTopicBtn) {
      nav?.openTopic?.(openTopicBtn.dataset.resOpenTopic);
      return;
    }

    const copyBtn = e.target.closest('[data-res-copy-msg]');
    if (copyBtn) {
      const msg = state.messages.find((m) => m.id === copyBtn.dataset.resCopyMsg);
      if (msg) copyText(msg.content || msg.reasoning || '');
      return;
    }

    const saveBtn = e.target.closest('[data-res-save-msg]');
    if (saveBtn) {
      saveMessageAsNote(saveBtn.dataset.resSaveMsg);
      return;
    }

    const exportBtn = e.target.closest('[data-res-note-export]');
    if (exportBtn) {
      e.stopPropagation();
      exportNoteMarkdown(exportBtn.dataset.resNoteExport);
      return;
    }

    const deleteBtn = e.target.closest('[data-res-note-delete]');
    if (deleteBtn) {
      e.stopPropagation();
      const id = deleteBtn.dataset.resNoteDelete;
      if (String(state.selectedNoteId) === String(id)) {
        state.selectedNoteId = null;
      }
      await removeNote(id);
      nav?.refreshIndicators?.();
      nav?.toast?.('已删除该条物理科研笔记。', 'info');
      render();
      return;
    }

    const reaskBtn = e.target.closest('[data-res-note-reask]');
    if (reaskBtn) {
      const allNotes = store.getState()?.notes || [];
      const note = allNotes.find((n) => String(n.id) === String(reaskBtn.dataset.resNoteReask));
      if (note) {
        injectContext({
          suggestedMode: note.mode || state.mode,
          sourceType: 'note',
          sourceId: String(note.id),
          topicId: note.topicId || '',
          title: note.title,
          summary: String(note.content || '').slice(0, 220),
          prompt: `基于我之前归档的物理科研笔记《${note.title}》，请进一步深化其中的核心方程推导并提出下一步实验或建模切入点：`,
        });
      }
      return;
    }

    if (e.target.closest('[data-res-note-back]')) {
      state.selectedNoteId = null;
      render();
      return;
    }

    const noteOpenCard = e.target.closest('[data-res-note-open]');
    if (noteOpenCard) {
      state.selectedNoteId = noteOpenCard.dataset.resNoteOpen;
      render();
      return;
    }

    const actionBtn = e.target.closest('[data-res-action]');
    if (actionBtn) {
      const act = actionBtn.dataset.resAction;
      if (act === 'send-prompt') {
        const inputEl = rootEl.querySelector('[data-res-input]');
        sendPrompt(inputEl ? inputEl.value : state.draft);
      } else if (act === 'submit-draft-audit') {
        const auditEl = rootEl.querySelector('[data-res-draft-audit-input]');
        const rawDraft = String(auditEl ? auditEl.value : state.draftAuditText || '').trim();
        if (!rawDraft) {
          nav?.toast?.('请先在草稿框中粘贴或输入至少 1 行物理推导步骤。', 'warning');
          return;
        }
        const soc = ensureSocraticSession(false);
        soc.draftAuditMode = true;
        soc.stage = 'S3_AUDIT_LINE';
        const auditPrompt = buildDraftAuditPrompt(rawDraft, state.context || {});
        state.draftAuditText = '';
        sendPrompt(auditPrompt);
      } else if (act === 'stop-stream') {
        stopStreaming();
      } else if (act === 'clear-chat') {
        stopStreaming();
        state.messages = [];
        state.socraticSession = createSocraticSession(state.context || {});
        render();
        nav?.toast?.('已清空当前物理科研对话。', 'info');
      } else if (act === 'save-thread') {
        saveWholeThreadAsNote();
      } else if (act === 'dismiss-context') {
        state.context = null;
        state.socraticSession = createSocraticSession({});
        render();
      } else if (act === 'open-account') {
        openAccount();
      } else if (act === 'toggle-custom-model') {
        const ch = getAiChannelState();
        state.editingCustomModel = !state.editingCustomModel;
        state.customModelDraft =
          ch.channel === 'custom' ? ch.custom?.model || '' : ch.prefs?.ssoModel || '';
        render();
        if (state.editingCustomModel) {
          const inp = rootEl.querySelector('[data-res-custom-model-input]');
          if (inp) inp.focus();
        }
      } else if (act === 'apply-custom-model') {
        const inp = rootEl.querySelector('[data-res-custom-model-input]');
        applyCustomModelId(inp ? inp.value : state.customModelDraft);
      } else if (act === 'cancel-custom-model') {
        state.editingCustomModel = false;
        state.customModelDraft = '';
        render();
      } else if (act === 'continue-from-reasoning') {
        sendPrompt(
          '请基于你刚才的深度思考推演过程，直接输出完整、清晰、结构化的正式物理推导与结论正文（规范使用 LaTeX 公式，无需重复思考过程）。'
        );
      } else if (act === 'retry-open-model') {
        const sel = rootEl.querySelector('[data-res-model-select]');
        if (sel) {
          sel.scrollIntoView({ behavior: 'smooth', block: 'center' });
          sel.focus();
          nav?.toast?.('请选择其他模型后点击重试或重新提问。', 'info');
        } else {
          openAccount();
        }
      } else if (act === 'retry-default-model') {
        const ch = getAiChannelState();
        saveAiModelPrefs({
          ssoModel: '',
          preferredChannel: ch.auth?.loggedIn ? 'sso' : 'auto',
        });
        window.dispatchEvent(new CustomEvent('quantaforge:authchange'));
        const lastPrompt = findLastUserPrompt();
        popTrailingFailedPair();
        if (lastPrompt) {
          nav?.toast?.('已切回平台默认模型并重新发送上一问…', 'info');
          sendPrompt(lastPrompt, { overrideModel: '' });
        } else {
          render();
        }
      } else if (act === 'retry-last-prompt') {
        const lastPrompt = findLastUserPrompt();
        popTrailingFailedPair();
        if (lastPrompt) {
          sendPrompt(lastPrompt);
        } else {
          render();
        }
      } else if (act === 'sso-login') {
        await startSsoLogin('research_bar', {
          onUnavailable: (msg) => {
            nav?.toast?.(msg, 'info');
            openAccount();
          },
        });
      }
    }
  });

  rootEl.addEventListener('input', (e) => {
    if (e.target.matches('[data-res-input]')) {
      state.draft = e.target.value;
    } else if (e.target.matches('[data-res-draft-audit-input]')) {
      state.draftAuditText = e.target.value;
    } else if (e.target.matches('[data-res-custom-model-input]')) {
      state.customModelDraft = e.target.value;
    } else if (e.target.matches('[data-res-note-search]')) {
      state.noteSearch = e.target.value;
      const pos = e.target.selectionStart;
      render();
      const nextSearch = rootEl.querySelector('[data-res-note-search]');
      if (nextSearch) {
        nextSearch.focus();
        if (typeof pos === 'number') nextSearch.setSelectionRange(pos, pos);
      }
    }
  });

  rootEl.addEventListener('keydown', (e) => {
    if (e.target.matches('[data-res-input]') && e.key === 'Enter' && !e.shiftKey && !e.isComposing) {
      e.preventDefault();
      sendPrompt(e.target.value);
    } else if (e.target.matches('[data-res-custom-model-input]') && e.key === 'Enter' && !e.isComposing) {
      e.preventDefault();
      applyCustomModelId(e.target.value);
    } else if (e.target.matches('[data-res-custom-model-input]') && e.key === 'Escape') {
      state.editingCustomModel = false;
      state.customModelDraft = '';
      render();
    }
  });

  window.addEventListener('quantaforge:authchange', refreshAuthUi);

  store.subscribe(() => {
    if (rootEl.classList.contains('active') && !state.streaming) {
      const activeEl = document.activeElement;
      const editingInput =
        activeEl &&
        activeEl.matches('[data-res-input], [data-res-note-search], [data-res-custom-model-input]');
      if (!editingInput) {
        render();
      }
    }
  });

  return {
    render,
    injectContext,
    refreshAuthUi,
    loadContext: injectContext,
  };
}
