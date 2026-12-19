// 格物天枢 · QuantaForge — Unified Learning State, SM-2 / Ebbinghaus SRS & SQLite Sync Store

import { getAuthState, isBackendAvailable } from './sso-ai.js';
import {
  getLearningMode as getCoreLearningMode,
  setLearningMode as setCoreLearningMode,
  normalizeLearningMode,
  onLearningModeChange,
} from './core/study-mode.js';

export const LS_STATE_KEY = 'quantaforge_state_v1';
const DAY_MS = 24 * 60 * 60 * 1000;

// Canonical fallback catalog strictly aligned with CONTRACT.md 1.1 & 1.3
const FALLBACK_PILLARS = [
  { id: 'mechanics', name: '经典力学与分析力学', shortName: '力学变分', color: '#0E7490' },
  { id: 'electromagnetism', name: '电磁场与波动光学', shortName: '电磁光学', color: '#1D4ED8' },
  { id: 'thermodynamics', name: '热力学与统计物理', shortName: '热统熵增', color: '#B45309' },
  { id: 'relativity', name: '相对论与弯曲时空', shortName: '时空引力', color: '#7C3AED' },
  { id: 'quantum', name: '量子力学基础', shortName: '量子力学', color: '#0F766E' },
  { id: 'condensed', name: '凝聚态与量子材料', shortName: '凝聚态物', color: '#047857' },
  { id: 'particle', name: '粒子、核物理与场论', shortName: '粒子场论', color: '#BE123C' },
  { id: 'astrophysics', name: '天体物理、宇宙与流体', shortName: '宇宙流体', color: '#0369A1' },
];

const FALLBACK_TOPICS = [
  { id: 'mec-newton', pillarId: 'mechanics', level: 1, code: 'MEC-01', title: '牛顿定律、惯性系与动量角动量守恒' },
  { id: 'mec-osc', pillarId: 'mechanics', level: 1, code: 'MEC-02', title: '简谐振动、阻尼共振与耦合简正模' },
  { id: 'mec-lagrange', pillarId: 'mechanics', level: 2, code: 'MEC-03', title: '最小作用量原理、拉格朗日方程与诺特定理' },
  { id: 'mec-chaos', pillarId: 'mechanics', level: 3, code: 'MEC-04', title: '哈密顿相空间、三体轨道与非线性混沌' },
  { id: 'mec-rigid', pillarId: 'mechanics', level: 2, code: 'MEC-05', title: '刚体转动、惯量张量与欧拉陀螺进动' },
  { id: 'em-fields', pillarId: 'electromagnetism', level: 1, code: 'EM-01', title: '库仑高斯定律、静电场与电势多极展开' },
  { id: 'em-maxwell', pillarId: 'electromagnetism', level: 2, code: 'EM-02', title: '麦克斯韦方程组、位移电流与电磁波辐射' },
  { id: 'em-optics', pillarId: 'electromagnetism', level: 2, code: 'EM-03', title: '波动光学、菲涅耳衍射与激光干涉测距' },
  { id: 'em-gauge', pillarId: 'electromagnetism', level: 4, code: 'EM-04', title: '四维电磁势、规范不变性与阿哈罗诺夫-玻姆效应' },
  { id: 'em-laser', pillarId: 'electromagnetism', level: 3, code: 'EM-05', title: '受激辐射、激光谐振腔与非线性光学' },
  { id: 'thm-laws', pillarId: 'thermodynamics', level: 1, code: 'THM-01', title: '热力学四大定律、卡诺循环与自由能判据' },
  { id: 'thm-boltzmann', pillarId: 'thermodynamics', level: 2, code: 'THM-02', title: '玻尔兹曼熵、麦克斯韦速率分布与配分函数' },
  { id: 'thm-phase', pillarId: 'thermodynamics', level: 3, code: 'THM-03', title: '伊辛模型、自发对称破缺与朗道相变理论' },
  { id: 'thm-noneq', pillarId: 'thermodynamics', level: 4, code: 'THM-04', title: '涨落耗散定理、布朗运动与非平衡统计' },
  { id: 'thm-qstat', pillarId: 'thermodynamics', level: 3, code: 'THM-05', title: '黑体辐射、费米海与玻色-爱因斯坦凝聚' },
  { id: 'rel-special', pillarId: 'relativity', level: 2, code: 'REL-01', title: '狭义相对论、洛伦兹变换与质能等价' },
  { id: 'rel-tensor', pillarId: 'relativity', level: 3, code: 'REL-02', title: '四维时空张量、能动张量与协变电动力学' },
  { id: 'rel-gr', pillarId: 'relativity', level: 3, code: 'REL-03', title: '等效原理、爱因斯坦场方程与史瓦西黑洞' },
  { id: 'rel-gw', pillarId: 'relativity', level: 4, code: 'REL-04', title: '弱场线性引力波、四极辐射与并合啁啾' },
  { id: 'rel-bh-thermo', pillarId: 'relativity', level: 4, code: 'REL-05', title: '克尔旋转黑洞、能层拖拽与霍金辐射热力学' },
  { id: 'qm-wave', pillarId: 'quantum', level: 2, code: 'QM-01', title: '波粒二象性、薛定谔方程与一维势垒隧穿' },
  { id: 'qm-hilbert', pillarId: 'quantum', level: 2, code: 'QM-02', title: '希尔伯特空间、厄米算符与海森堡不确定性' },
  { id: 'qm-spin', pillarId: 'quantum', level: 3, code: 'QM-03', title: '自旋角动量、布洛赫球与泡利不相容原理' },
  { id: 'qm-entangle', pillarId: 'quantum', level: 4, code: 'QM-04', title: '量子纠缠、贝尔不等式破缺与量子退相干' },
  { id: 'qm-hydrogen', pillarId: 'quantum', level: 3, code: 'QM-05', title: '中心力场、氢原子量子轨道与塞曼精细光谱' },
  { id: 'cnd-band', pillarId: 'condensed', level: 2, code: 'CND-01', title: '布洛赫定理、电子能带结构与半导体 PN 结' },
  { id: 'cnd-phonon', pillarId: 'condensed', level: 3, code: 'CND-02', title: '晶格动力学、声子色散与准粒子涌现' },
  { id: 'cnd-super', pillarId: 'condensed', level: 3, code: 'CND-03', title: '库珀对、BCS 超导理论与约瑟夫森效应' },
  { id: 'cnd-topo', pillarId: 'condensed', level: 4, code: 'CND-04', title: '整数量子霍尔效应、陈数与拓扑绝缘体' },
  { id: 'cnd-mott-spin', pillarId: 'condensed', level: 4, code: 'CND-05', title: '量子磁性、巨磁阻自旋电子学与莫特强关联电子' },
  { id: 'prt-nuclear', pillarId: 'particle', level: 2, code: 'PRT-01', title: '原子核结合能、核裂变聚变与劳森判据' },
  { id: 'prt-qft', pillarId: 'particle', level: 3, code: 'PRT-02', title: '二次量子化、路径积分与费曼图微扰展开' },
  { id: 'prt-sm', pillarId: 'particle', level: 4, code: 'PRT-03', title: '标准模型规范群与希格斯自发对称破缺' },
  { id: 'prt-sym', pillarId: 'particle', level: 4, code: 'PRT-04', title: 'CPT 守恒、宇称不守恒与超出标准模型探索' },
  { id: 'prt-qcd-rg', pillarId: 'particle', level: 4, code: 'PRT-05', title: '量子色动力学 QCD、夸克禁闭与重整化群流' },
  { id: 'ast-fluid', pillarId: 'astrophysics', level: 2, code: 'AST-01', title: '纳维-斯托克斯方程、伯努利升力与雷诺湍流' },
  { id: 'ast-stellar', pillarId: 'astrophysics', level: 3, code: 'AST-02', title: '恒星静力平衡、电子简并压与钱德拉塞卡极限' },
  { id: 'ast-cosmo', pillarId: 'astrophysics', level: 3, code: 'AST-03', title: '弗里德曼方程、宇宙微波背景与暗能量膨胀' },
  { id: 'ast-plasma', pillarId: 'astrophysics', level: 4, code: 'AST-04', title: '磁流体力学 MHD、等离子体约束与阿尔文波' },
  { id: 'ast-nonlinear', pillarId: 'astrophysics', level: 3, code: 'AST-05', title: '非线性波动、KdV 孤立子与图灵反应扩散自组织' },
];

let catalogPillars = FALLBACK_PILLARS;
let catalogTopics = FALLBACK_TOPICS;
let catalogTopicMap = new Map(FALLBACK_TOPICS.map((t) => [t.id, t]));
let catalogQuestions = [];
let catalogQuestionMap = new Map();
let catalogLoadedPromise = null;

function refreshCatalogMaps() {
  catalogTopicMap = new Map(catalogTopics.map((t) => [t.id, t]));
  catalogQuestionMap = new Map(catalogQuestions.map((q) => [String(q.id), q]));
}

async function loadCatalogData() {
  if (catalogLoadedPromise) return catalogLoadedPromise;
  catalogLoadedPromise = Promise.allSettled([
    import('./data/curriculum-data.js'),
    import('./data/dojo-questions.js'),
    import('./data/dojo-fp-physics.js'),
  ]).then(([currRes, dojoRes, fpDojoRes]) => {
    if (currRes.status === 'fulfilled' && currRes.value) {
      if (Array.isArray(currRes.value.PILLARS) && currRes.value.PILLARS.length > 0) {
        catalogPillars = currRes.value.PILLARS;
      }
      if (Array.isArray(currRes.value.TOPICS) && currRes.value.TOPICS.length > 0) {
        catalogTopics = currRes.value.TOPICS;
      }
    }
    const mergedQuestions = [];
    const seenIds = new Set();
    if (dojoRes.status === 'fulfilled' && dojoRes.value && Array.isArray(dojoRes.value.QUESTIONS)) {
      for (const q of dojoRes.value.QUESTIONS) {
        if (q?.id && !seenIds.has(String(q.id))) {
          seenIds.add(String(q.id));
          mergedQuestions.push(q);
        }
      }
    }
    if (fpDojoRes.status === 'fulfilled' && fpDojoRes.value) {
      const fpList = fpDojoRes.value.PHYSICS_FP_QUESTIONS || fpDojoRes.value.default || [];
      if (Array.isArray(fpList)) {
        for (const q of fpList) {
          if (q?.id && !seenIds.has(String(q.id))) {
            seenIds.add(String(q.id));
            mergedQuestions.push(q);
          }
        }
      }
    }
    if (mergedQuestions.length > 0) {
      for (const existing of catalogQuestions) {
        if (existing?.id && !seenIds.has(String(existing.id))) {
          seenIds.add(String(existing.id));
          mergedQuestions.push(existing);
        }
      }
      catalogQuestions = mergedQuestions;
    }
    refreshCatalogMaps();
  });
  return catalogLoadedPromise;
}

function createEmptyState() {
  return {
    version: 1,
    preferences: {
      learningMode: getCoreLearningMode(),
    },
    masteredTopics: {},
    questionStats: {},
    srs: {},
    notes: [],
    aiHistory: [],
    updatedAt: new Date().toISOString(),
  };
}

function normalizeState(raw) {
  const base = createEmptyState();
  if (!raw || typeof raw !== 'object') return base;

  const masteredTopics = {};
  if (raw.masteredTopics && typeof raw.masteredTopics === 'object') {
    for (const [topicId, entry] of Object.entries(raw.masteredTopics)) {
      if (!entry || typeof entry !== 'object') continue;
      const lvl = entry.level === 'mastered' ? 'mastered' : entry.level === 'learning' ? 'learning' : null;
      if (lvl) {
        masteredTopics[topicId] = {
          level: lvl,
          updatedAt: String(entry.updatedAt || new Date().toISOString()),
        };
      }
    }
  }

  const questionStats = {};
  if (raw.questionStats && typeof raw.questionStats === 'object') {
    for (const [qId, st] of Object.entries(raw.questionStats)) {
      if (!st || typeof st !== 'object') continue;
      questionStats[String(qId)] = {
        attempts: Math.max(0, Number(st.attempts) || 0),
        correct: Math.max(0, Number(st.correct) || 0),
        wrongCount: Math.max(0, Number(st.wrongCount) || 0),
        lastWrongAt: st.lastWrongAt ? String(st.lastWrongAt) : null,
        lastAnsweredAt: st.lastAnsweredAt ? String(st.lastAnsweredAt) : null,
        lastChosenIndex: st.lastChosenIndex !== undefined ? st.lastChosenIndex : null,
        lastResponse: st.lastResponse !== undefined ? st.lastResponse : null,
        lastDiagnostic: st.lastDiagnostic ? String(st.lastDiagnostic) : '',
        lastTrapTag: st.lastTrapTag ? String(st.lastTrapTag) : '',
        lastScore: Number.isFinite(Number(st.lastScore)) ? Number(st.lastScore) : null,
        kind: String(st.kind || 'mcq'),
        masteredInFurnace: Boolean(st.masteredInFurnace),
        clearedAt: st.clearedAt ? String(st.clearedAt) : null,
        topicId: String(st.topicId || ''),
        pillarId: String(st.pillarId || ''),
      };
    }
  }

  const srs = {};
  if (raw.srs && typeof raw.srs === 'object') {
    for (const [topicId, rec] of Object.entries(raw.srs)) {
      if (!rec || typeof rec !== 'object') continue;
      srs[topicId] = {
        intervalDays: Math.max(0.5, Number(rec.intervalDays) || 1),
        easeFactor: Math.min(3.0, Math.max(1.3, Number(rec.easeFactor) || 2.5)),
        reps: Math.max(0, Math.round(Number(rec.reps) || 0)),
        nextReviewAt: String(rec.nextReviewAt || new Date().toISOString()),
        lastReviewedAt: String(rec.lastReviewedAt || rec.updatedAt || new Date().toISOString()),
        lastScore: Math.min(5, Math.max(0, Number(rec.lastScore) || 3)),
      };
    }
  }

  const notes = Array.isArray(raw.notes)
    ? raw.notes
        .filter((n) => n && typeof n === 'object' && String(n.content || '').trim())
        .map((n) => ({
          id: n.id ?? `local-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          title: String(n.title || '未命名物理科研笔记'),
          topicId: String(n.topicId || n.topic_id || ''),
          mode: String(n.mode || 'theorem'),
          content: String(n.content || ''),
          createdAt: String(n.createdAt || n.created_at || new Date().toISOString()),
          updatedAt: String(n.updatedAt || n.createdAt || n.created_at || new Date().toISOString()),
        }))
        .slice(0, 200)
    : [];

  const aiHistory = Array.isArray(raw.aiHistory)
    ? raw.aiHistory
        .filter((h) => h && typeof h === 'object')
        .map((h) => ({
          id: String(h.id || `ai-${Date.now()}`),
          mode: String(h.mode || 'intuition'),
          topicId: String(h.topicId || ''),
          title: String(h.title || h.contextLabel || ''),
          contextLabel: String(h.contextLabel || h.title || ''),
          messages: Array.isArray(h.messages) ? h.messages.slice(-24) : [],
          createdAt: String(h.createdAt || new Date().toISOString()),
        }))
        .slice(0, 30)
    : [];

  const rawLearningMode = raw.preferences?.learningMode ?? raw.learningMode ?? getCoreLearningMode();

  return {
    version: 1,
    preferences: {
      learningMode: normalizeLearningMode(rawLearningMode),
    },
    masteredTopics,
    questionStats,
    srs,
    notes,
    aiHistory,
    updatedAt: String(raw.updatedAt || new Date().toISOString()),
  };
}

function toTimestamp(iso) {
  const t = Date.parse(iso || '');
  return Number.isFinite(t) ? t : 0;
}

function mergeStates(localState, cloudState) {
  const loc = normalizeState(localState);
  if (!cloudState || typeof cloudState !== 'object') return loc;
  const cld = normalizeState(cloudState);

  const merged = createEmptyState();
  merged.preferences = {
    learningMode: normalizeLearningMode(
      toTimestamp(loc.updatedAt) >= toTimestamp(cld.updatedAt)
        ? loc.preferences?.learningMode
        : cld.preferences?.learningMode
    ),
  };

  // Merge masteredTopics (newer updatedAt wins)
  const topicIds = new Set([...Object.keys(loc.masteredTopics), ...Object.keys(cld.masteredTopics)]);
  for (const tid of topicIds) {
    const a = loc.masteredTopics[tid];
    const b = cld.masteredTopics[tid];
    if (a && !b) merged.masteredTopics[tid] = a;
    else if (!a && b) merged.masteredTopics[tid] = b;
    else merged.masteredTopics[tid] = toTimestamp(a.updatedAt) >= toTimestamp(b.updatedAt) ? a : b;
  }

  // Merge questionStats (keep higher attempts / latest activity)
  const qIds = new Set([...Object.keys(loc.questionStats), ...Object.keys(cld.questionStats)]);
  for (const qid of qIds) {
    const a = loc.questionStats[qid];
    const b = cld.questionStats[qid];
    if (a && !b) {
      merged.questionStats[qid] = a;
    } else if (!a && b) {
      merged.questionStats[qid] = b;
    } else {
      const aTime = Math.max(toTimestamp(a.lastAnsweredAt), toTimestamp(a.lastWrongAt), toTimestamp(a.clearedAt));
      const bTime = Math.max(toTimestamp(b.lastAnsweredAt), toTimestamp(b.lastWrongAt), toTimestamp(b.clearedAt));
      const newer = aTime >= bTime ? a : b;
      merged.questionStats[qid] = {
        ...newer,
        attempts: Math.max(a.attempts, b.attempts),
        correct: Math.max(a.correct, b.correct),
        wrongCount: Math.max(a.wrongCount, b.wrongCount),
        topicId: newer.topicId || a.topicId || b.topicId,
        pillarId: newer.pillarId || a.pillarId || b.pillarId,
      };
    }
  }

  // Merge SRS (newer lastReviewedAt wins)
  const srsIds = new Set([...Object.keys(loc.srs), ...Object.keys(cld.srs)]);
  for (const tid of srsIds) {
    const a = loc.srs[tid];
    const b = cld.srs[tid];
    if (a && !b) merged.srs[tid] = a;
    else if (!a && b) merged.srs[tid] = b;
    else merged.srs[tid] = toTimestamp(a.lastReviewedAt) >= toTimestamp(b.lastReviewedAt) ? a : b;
  }

  // Merge notes (dedupe by id or title+content prefix)
  merged.notes = mergeNoteLists(loc.notes, cld.notes);

  // Merge aiHistory
  const histSeen = new Set();
  const combinedHist = [...loc.aiHistory, ...cld.aiHistory].sort(
    (a, b) => toTimestamp(b.createdAt) - toTimestamp(a.createdAt)
  );
  for (const h of combinedHist) {
    if (!histSeen.has(h.id)) {
      histSeen.add(h.id);
      merged.aiHistory.push(h);
    }
    if (merged.aiHistory.length >= 30) break;
  }

  merged.updatedAt = new Date().toISOString();
  return merged;
}

function mergeNoteLists(primaryNotes = [], secondaryNotes = []) {
  const result = [];
  const seenIds = new Set();
  const seenFingerprints = new Set();

  const all = [...primaryNotes, ...secondaryNotes].sort(
    (a, b) => toTimestamp(b.createdAt) - toTimestamp(a.createdAt)
  );

  for (const n of all) {
    if (!n || !String(n.content || '').trim()) continue;
    const idKey = String(n.id);
    const fp = `${String(n.title || '').trim()}::${String(n.content || '').slice(0, 120)}`;
    if (seenIds.has(idKey) || seenFingerprints.has(fp)) continue;
    seenIds.add(idKey);
    seenFingerprints.add(fp);
    result.push(n);
    if (result.length >= 200) break;
  }
  return result;
}

// ============================================================================
// Internal Store Instance
// ============================================================================

let state = loadLocalState();
const listeners = new Set();
let syncTimer = null;

// Keep store.state.preferences.learningMode in lockstep with topbar / study-mode.js
onLearningModeChange((mode) => {
  const norm = normalizeLearningMode(mode);
  if (state.preferences?.learningMode !== norm) {
    state.preferences = { ...(state.preferences || {}), learningMode: norm };
    persistLocalState();
    notify();
    scheduleCloudSync();
  }
});

function loadLocalState() {
  try {
    if (typeof localStorage === 'undefined') return createEmptyState();
    const raw = localStorage.getItem(LS_STATE_KEY);
    if (!raw) return createEmptyState();
    return normalizeState(JSON.parse(raw));
  } catch {
    return createEmptyState();
  }
}

function persistLocalState() {
  try {
    if (typeof localStorage === 'undefined') return;
    state.updatedAt = new Date().toISOString();
    localStorage.setItem(LS_STATE_KEY, JSON.stringify(state));
  } catch {
    // ignore storage quota failures
  }
}

function notify() {
  for (const fn of listeners) {
    try {
      fn(state);
    } catch {
      // isolate subscriber exceptions
    }
  }
}

function scheduleCloudSync() {
  if (!isBackendAvailable()) return;
  if (syncTimer) clearTimeout(syncTimer);
  syncTimer = setTimeout(() => {
    syncTimer = null;
    store.syncToCloud().catch(() => {});
  }, 850);
}

function getApiHeaders(extra = {}) {
  const auth = getAuthState();
  return {
    'X-Visitor-Sub': auth.userSub || 'guest',
    ...extra,
  };
}

/**
 * Computes Ebbinghaus memory stability S (in days) from an SM-2 SRS record.
 * Memory retention obeys R(t) = exp(-t / S).
 */
function computeStabilityDays(srsRec) {
  if (!srsRec) return 2.2;
  const interval = Math.max(1, Number(srsRec.intervalDays) || 1);
  const ef = Math.max(1.3, Number(srsRec.easeFactor) || 2.5);
  const reps = Math.max(0, Number(srsRec.reps) || 0);
  const baseS = interval * (1.8 + 0.55 * Math.min(reps, 5)) * (ef / 2.3);
  return Math.max(1.5, Math.min(90, baseS));
}

function computeTheoreticalSrsRetention(day) {
  if (day <= 0) return 1;
  if (day <= 1) return Math.exp(-day / 2.2);
  if (day <= 3) return Math.exp(-(day - 1) / 5.5);
  if (day <= 7) return Math.exp(-(day - 3) / 12.5);
  if (day <= 15) return Math.exp(-(day - 7) / 26.0);
  return Math.exp(-(day - 15) / 52.0);
}

function applySm2Review(topicId, quality, nowMs = Date.now()) {
  const nowIso = new Date(nowMs).toISOString();
  const q = Math.min(5, Math.max(0, Math.round(Number(quality) || 0)));
  const curSrs = state.srs[topicId] || {
    intervalDays: 1,
    easeFactor: 2.5,
    reps: 0,
    nextReviewAt: nowIso,
    lastReviewedAt: nowIso,
    lastScore: 3,
  };

  let reps = curSrs.reps;
  let intervalDays = curSrs.intervalDays;
  let easeFactor = curSrs.easeFactor;

  if (q < 3) {
    reps = 0;
    intervalDays = 1;
    easeFactor = Math.max(1.3, Number((easeFactor - 0.2).toFixed(3)));
  } else {
    reps += 1;
    if (reps === 1) intervalDays = 1;
    else if (reps === 2) intervalDays = 3;
    else if (reps === 3) intervalDays = 7;
    else intervalDays = Math.min(90, Math.round(intervalDays * easeFactor));

    const efDelta = 0.1 - (5 - q) * (0.08 + (5 - q) * 0.02);
    easeFactor = Math.min(3.0, Math.max(1.3, Number((easeFactor + efDelta).toFixed(3))));
  }

  state.srs[topicId] = {
    intervalDays,
    easeFactor,
    reps,
    nextReviewAt: new Date(nowMs + intervalDays * DAY_MS).toISOString(),
    lastReviewedAt: nowIso,
    lastScore: q,
  };
}

export const store = {
  /**
   * Loads catalog metadata, restores local state, and merges cloud SQLite state & notes.
   */
  async init() {
    state = loadLocalState();
    await loadCatalogData();
    notify();

    if (typeof fetch !== 'function' || !isBackendAvailable()) {
      return;
    }

    try {
      const headers = getApiHeaders();
      const [stateRes, notesRes] = await Promise.allSettled([
        fetch('/api/state', { method: 'GET', headers, cache: 'no-store' }),
        fetch('/api/notes', { method: 'GET', headers, cache: 'no-store' }),
      ]);

      let changed = false;

      if (stateRes.status === 'fulfilled' && stateRes.value.ok) {
        const ct = (stateRes.value.headers.get('content-type') || '').toLowerCase();
        if (ct.includes('application/json')) {
          const data = await stateRes.value.json().catch(() => null);
          if (data?.ok && data.state && typeof data.state === 'object') {
            state = mergeStates(state, data.state);
            changed = true;
          }
        }
      }

      if (notesRes.status === 'fulfilled' && notesRes.value.ok) {
        const ct = (notesRes.value.headers.get('content-type') || '').toLowerCase();
        if (ct.includes('application/json')) {
          const data = await notesRes.value.json().catch(() => null);
          if (data?.ok && Array.isArray(data.notes) && data.notes.length > 0) {
            state.notes = mergeNoteLists(data.notes, state.notes);
            changed = true;
          }
        }
      }

      if (changed) {
        if (state.preferences?.learningMode) {
          setCoreLearningMode(state.preferences.learningMode, { persist: true, silent: true, source: 'cloud-sync' });
        }
        persistLocalState();
        notify();
      }
    } catch {
      // Silent fallback to localStorage
    }
  },

  subscribe(fn) {
    if (typeof fn !== 'function') return () => {};
    listeners.add(fn);
    return () => {
      listeners.delete(fn);
    };
  },

  getState() {
    return state;
  },

  getLearningMode() {
    return getCoreLearningMode();
  },

  setLearningMode(mode, opts = {}) {
    const next = setCoreLearningMode(mode, opts);
    state.preferences = { ...(state.preferences || {}), learningMode: next };
    persistLocalState();
    notify();
    scheduleCloudSync();
    return next;
  },

  registerQuestions(extraQuestions = []) {
    if (!Array.isArray(extraQuestions) || extraQuestions.length === 0) return;
    let added = false;
    for (const q of extraQuestions) {
      if (!q || !q.id) continue;
      const key = String(q.id);
      if (!catalogQuestionMap.has(key)) {
        catalogQuestions.push(q);
        catalogQuestionMap.set(key, q);
        added = true;
      }
    }
    if (added) {
      refreshCatalogMaps();
    }
  },

  setTopicStatus(topicId, status) {
    const id = String(topicId || '').trim();
    if (!id) return;
    const now = new Date().toISOString();

    if (status === 'none' || !status) {
      delete state.masteredTopics[id];
    } else if (status === 'learning' || status === 'mastered') {
      state.masteredTopics[id] = { level: status, updatedAt: now };

      if (!state.srs[id]) {
        const initDays = status === 'mastered' ? 3 : 1;
        state.srs[id] = {
          intervalDays: initDays,
          easeFactor: status === 'mastered' ? 2.5 : 2.3,
          reps: status === 'mastered' ? 2 : 1,
          nextReviewAt: new Date(Date.now() + initDays * DAY_MS).toISOString(),
          lastReviewedAt: now,
          lastScore: status === 'mastered' ? 5 : 3,
        };
      }
    }

    persistLocalState();
    notify();
    scheduleCloudSync();
  },

  /**
   * Records a Dojo answer, feeds Mistake Furnace on wrong answers, and updates topic SM-2 SRS.
   * Supports all signatures:
   *   - recordAnswer(question, isCorrect: boolean, chosenIndex?: number | { inFurnace })
   *   - recordAnswer(question, chosenIndex: number, { inFurnace?: boolean })
   *   - recordAnswer(question, { correct, isCorrect, score, diagnostic, trapTag, errorMag, srsQuality, response, inFurnace }, meta)
   */
  recordAnswer(question, secondArg, thirdArg = null) {
    const qObj = typeof question === 'object' && question ? question : catalogQuestionMap.get(String(question)) || {};
    const qId = String(typeof question === 'string' ? question : qObj.id || '').trim();
    if (!qId) return;

    if (typeof question === 'object' && question && question.id && !catalogQuestionMap.has(qId)) {
      catalogQuestions.push(question);
      catalogQuestionMap.set(qId, question);
    }

    const metaObj = thirdArg && typeof thirdArg === 'object' ? thirdArg : {};
    let isCorrect = false;
    let chosenIndex = null;
    let inFurnace = Boolean(metaObj.inFurnace);
    let score = null;
    let diagnostic = String(metaObj.diagnostic || '');
    let trapTag = String(metaObj.trapTag || qObj.trapTag || '');
    let responseVal = metaObj.response !== undefined ? metaObj.response : null;
    let customSrsQuality = Number.isFinite(Number(metaObj.srsQuality)) ? Number(metaObj.srsQuality) : null;

    if (secondArg && typeof secondArg === 'object') {
      isCorrect = Boolean(secondArg.isCorrect ?? secondArg.correct);
      if (Number.isFinite(Number(secondArg.score))) {
        score = Math.max(0, Math.min(1, Number(secondArg.score)));
      }
      if (secondArg.diagnostic) diagnostic = String(secondArg.diagnostic);
      if (secondArg.trapTag) trapTag = String(secondArg.trapTag);
      if (secondArg.response !== undefined) responseVal = secondArg.response;
      if (secondArg.inFurnace !== undefined) inFurnace = Boolean(secondArg.inFurnace);
      if (Number.isFinite(Number(secondArg.srsQuality))) {
        customSrsQuality = Math.max(1, Math.min(5, Math.round(Number(secondArg.srsQuality))));
      }
      if (typeof responseVal === 'number' && Number.isInteger(responseVal)) {
        chosenIndex = responseVal;
      } else if (Number.isInteger(secondArg.chosenIndex)) {
        chosenIndex = secondArg.chosenIndex;
      }
    } else if (typeof secondArg === 'boolean') {
      isCorrect = secondArg;
      chosenIndex = typeof thirdArg === 'number' ? thirdArg : null;
      responseVal = chosenIndex !== null ? chosenIndex : responseVal;
    } else {
      chosenIndex = typeof secondArg === 'number' ? secondArg : null;
      responseVal = chosenIndex !== null ? chosenIndex : secondArg;
      isCorrect = chosenIndex !== null && qObj.answer !== undefined ? chosenIndex === Number(qObj.answer) : Boolean(secondArg);
    }

    const nowMs = Date.now();
    const nowIso = new Date(nowMs).toISOString();
    const topicId = String(qObj.topicId || metaObj.topicId || state.questionStats[qId]?.topicId || '').trim();
    const topicMeta = topicId ? catalogTopicMap.get(topicId) : null;
    const pillarId = String(qObj.pillarId || qObj.pillar || topicMeta?.pillarId || state.questionStats[qId]?.pillarId || '').trim();
    const qKind = String(qObj.kind || qObj.interaction || state.questionStats[qId]?.kind || 'mcq');

    const prev = state.questionStats[qId] || {
      attempts: 0,
      correct: 0,
      wrongCount: 0,
      lastWrongAt: null,
      lastAnsweredAt: null,
      lastChosenIndex: null,
      lastResponse: null,
      lastDiagnostic: '',
      lastTrapTag: '',
      lastScore: null,
      kind: qKind,
      masteredInFurnace: false,
      clearedAt: null,
      topicId,
      pillarId,
    };

    const wasInFurnace = prev.wrongCount > 0 && !prev.masteredInFurnace;
    const clearedNow = isCorrect && (inFurnace || wasInFurnace);

    const next = {
      ...prev,
      attempts: prev.attempts + 1,
      correct: prev.correct + (isCorrect ? 1 : 0),
      wrongCount: prev.wrongCount + (isCorrect ? 0 : 1),
      lastWrongAt: isCorrect ? prev.lastWrongAt : nowIso,
      lastAnsweredAt: nowIso,
      lastChosenIndex: chosenIndex,
      lastResponse: responseVal,
      lastDiagnostic: diagnostic || prev.lastDiagnostic || '',
      lastTrapTag: trapTag || prev.lastTrapTag || '',
      lastScore: score !== null ? score : isCorrect ? 1 : 0,
      kind: qKind,
      masteredInFurnace: isCorrect ? (clearedNow ? true : prev.masteredInFurnace) : false,
      clearedAt: clearedNow ? nowIso : prev.clearedAt,
      topicId: topicId || prev.topicId,
      pillarId: pillarId || prev.pillarId,
    };
    state.questionStats[qId] = next;

    if (topicId) {
      const quality =
        customSrsQuality !== null
          ? customSrsQuality
          : isCorrect
            ? prev.wrongCount === 0
              ? 5
              : 4
            : 1;
      applySm2Review(topicId, quality, nowMs);

      if (!state.masteredTopics[topicId]) {
        state.masteredTopics[topicId] = { level: 'learning', updatedAt: nowIso };
      }
    }

    persistLocalState();
    notify();
    scheduleCloudSync();
  },

  recordSrsReview(topicId, quality = 4) {
    const id = String(topicId || '').trim();
    if (!id) return;
    const nowMs = Date.now();
    applySm2Review(id, quality, nowMs);
    if (!state.masteredTopics[id]) {
      state.masteredTopics[id] = { level: 'learning', updatedAt: new Date(nowMs).toISOString() };
    }
    persistLocalState();
    notify();
    scheduleCloudSync();
  },

  clearMistake(qId) {
    const key = String(qId || '').trim();
    if (!key || !state.questionStats[key]) return;
    state.questionStats[key] = {
      ...state.questionStats[key],
      masteredInFurnace: true,
      clearedAt: new Date().toISOString(),
    };
    persistLocalState();
    notify();
    scheduleCloudSync();
  },

  clearAllMistakes() {
    const nowIso = new Date().toISOString();
    let changed = false;
    for (const [qId, st] of Object.entries(state.questionStats)) {
      if (st.wrongCount > 0 && !st.masteredInFurnace) {
        state.questionStats[qId] = {
          ...st,
          masteredInFurnace: true,
          clearedAt: nowIso,
        };
        changed = true;
      }
    }
    if (changed) {
      persistLocalState();
      notify();
      scheduleCloudSync();
    }
  },

  /**
   * Returns active (uncleared) mistakes sorted by wrongCount DESC then recency.
   */
  getMistakes() {
    const list = [];
    for (const [qId, st] of Object.entries(state.questionStats)) {
      if (st.wrongCount > 0 && !st.masteredInFurnace) {
        const q = catalogQuestionMap.get(qId) || null;
        const topicId = q?.topicId || st.topicId || '';
        const topic = topicId ? catalogTopicMap.get(topicId) || null : null;
        const pillarId = q?.pillarId || topic?.pillarId || st.pillarId || '';
        list.push({
          id: qId,
          qId,
          topicId,
          topicTitle: topic?.title || topicId,
          pillarId,
          wrongCount: st.wrongCount,
          attempts: st.attempts,
          correct: st.correct,
          lastWrongAt: st.lastWrongAt,
          lastResponse: st.lastResponse ?? null,
          lastDiagnostic: st.lastDiagnostic || '',
          lastTrapTag: st.lastTrapTag || q?.trapTag || '',
          kind: q?.kind || q?.interaction || st.kind || 'mcq',
          isHighRisk: st.wrongCount >= 2,
          question: q,
          stem: q?.stem || '',
          options: q?.options || [],
          answer: q?.answer ?? 0,
          hint: q?.hint || '',
          explanation: q?.explanation || '',
          formulaLatex: q?.formulaLatex || '',
          type: q?.type || 'intuition',
          level: q?.level || topic?.level || 1,
        });
      }
    }
    return list.sort((a, b) => {
      if (b.wrongCount !== a.wrongCount) return b.wrongCount - a.wrongCount;
      return toTimestamp(b.lastWrongAt) - toTimestamp(a.lastWrongAt);
    });
  },

  /**
   * Returns topics due for review plus Ebbinghaus forgetting curve points R(t) = e^(-t/S).
   */
  getDueReviews() {
    const nowMs = Date.now();
    const trackedTopics = [];
    let stabilitySum = 0;
    let retentionSum = 0;

    for (const [topicId, rec] of Object.entries(state.srs)) {
      const topic = catalogTopicMap.get(topicId) || null;
      const lastMs = toTimestamp(rec.lastReviewedAt) || nowMs;
      const nextMs = toTimestamp(rec.nextReviewAt) || nowMs;
      const daysSinceReview = Math.max(0, (nowMs - lastMs) / DAY_MS);
      const overdueDays = (nowMs - nextMs) / DAY_MS;
      const stability = computeStabilityDays(rec);
      const retention = Math.max(0.05, Math.min(1, Math.exp(-daysSinceReview / stability)));
      const isDue = nowMs >= nextMs || retention < 0.72 || rec.lastScore < 3;

      stabilitySum += stability;
      retentionSum += retention;

      trackedTopics.push({
        topicId,
        topic,
        title: topic?.title || topicId,
        pillarId: topic?.pillarId || '',
        level: topic?.level || 1,
        intervalDays: rec.intervalDays,
        easeFactor: rec.easeFactor,
        reps: rec.reps,
        lastScore: rec.lastScore,
        nextReviewAt: rec.nextReviewAt,
        lastReviewedAt: rec.lastReviewedAt,
        daysSinceReview: Number(daysSinceReview.toFixed(2)),
        overdueDays: Number(Math.max(0, overdueDays).toFixed(1)),
        stabilityDays: Number(stability.toFixed(2)),
        retention: Number(retention.toFixed(4)),
        retentionPct: Math.round(retention * 100),
        isDue,
        status: overdueDays > 1 ? 'overdue' : isDue ? 'due' : retention < 0.85 ? 'consolidating' : 'stable',
      });
    }

    trackedTopics.sort((a, b) => {
      if (a.isDue !== b.isDue) return a.isDue ? -1 : 1;
      return a.retention - b.retention;
    });

    const dueTopics = trackedTopics.filter((t) => t.isDue);
    const avgStability = trackedTopics.length > 0 ? stabilitySum / trackedTopics.length : 8.5;
    const averageRetention = trackedTopics.length > 0 ? retentionSum / trackedTopics.length : 1;

    const sampleDays = [0, 0.5, 1, 2, 3, 4, 5, 7, 10, 14, 18, 21, 25, 30];
    const curvePoints = sampleDays.map((day) => ({
      day,
      baselineRetention: Number(Math.exp(-day / 2.2).toFixed(4)),
      srsRetention: Number(computeTheoreticalSrsRetention(day).toFixed(4)),
      userRetention: Number(Math.exp(-day / avgStability).toFixed(4)),
    }));

    const markers = trackedTopics.slice(0, 12).map((t) => ({
      day: Math.min(30, Number(t.daysSinceReview.toFixed(2))),
      retention: t.retention,
      topicId: t.topicId,
      title: t.title,
      isDue: t.isDue,
    }));

    return {
      dueTopics,
      trackedTopics,
      dueCount: dueTopics.length,
      trackedCount: trackedTopics.length,
      averageRetention: Number(averageRetention.toFixed(4)),
      avgStabilityDays: Number(avgStability.toFixed(1)),
      curvePoints,
      markers,
    };
  },

  getEbbinghausSeries() {
    const info = this.getDueReviews();
    return {
      curvePoints: info.curvePoints,
      markers: info.markers,
      averageRetention: info.averageRetention,
      avgStabilityDays: info.avgStabilityDays,
    };
  },

  getSrsMetrics() {
    const due = this.getDueReviews();
    let furnaceTotal = 0;
    let furnaceCleared = 0;
    for (const st of Object.values(state.questionStats)) {
      if (st && st.wrongCount > 0) {
        furnaceTotal += 1;
        if (st.masteredInFurnace) furnaceCleared += 1;
      }
    }
    return {
      trackedCount: due.trackedCount,
      avgStability: due.avgStabilityDays,
      avgRetention: due.averageRetention,
      furnaceTotal,
      furnaceCleared,
    };
  },

  /**
   * Returns mastery & Dojo accuracy stats across all 8 physics pillars.
   */
  getPillarProgress() {
    return catalogPillars.map((pillar) => {
      const pillarId = pillar.id;
      const topicsInPillar = catalogTopics.filter((t) => t.pillarId === pillarId);
      const total = topicsInPillar.length || 4;
      let mastered = 0;
      let learning = 0;

      for (const t of topicsInPillar) {
        const st = state.masteredTopics[t.id];
        if (st?.level === 'mastered') mastered += 1;
        else if (st?.level === 'learning') learning += 1;
      }

      let answeredQuestions = 0;
      let correctQuestions = 0;
      for (const [qId, qst] of Object.entries(state.questionStats)) {
        const q = catalogQuestionMap.get(qId);
        const qPillar = q?.pillarId || qst.pillarId || catalogTopicMap.get(qst.topicId)?.pillarId;
        if (qPillar === pillarId) {
          answeredQuestions += qst.attempts;
          correctQuestions += qst.correct;
        }
      }

      const untouched = Math.max(0, total - mastered - learning);
      const percent = Math.round((mastered / total) * 100);
      const weightedPercent = Math.round(((mastered + learning * 0.45) / total) * 100);
      const accuracy = answeredQuestions > 0 ? Math.round((correctQuestions / answeredQuestions) * 100) : 0;

      return {
        id: pillarId,
        pillarId,
        name: pillar.name,
        shortName: pillar.shortName || pillar.name,
        color: pillar.color || '#0E7490',
        total,
        mastered,
        learning,
        untouched,
        percent,
        weightedPercent,
        answeredQuestions,
        correctQuestions,
        accuracy,
      };
    });
  },

  async saveResearchNote({ title = '', topicId = '', mode = 'theorem', content = '' } = {}) {
    const cleanContent = String(content || '').trim();
    if (!cleanContent) {
      throw new Error('笔记内容不能为空');
    }
    const cleanTitle = String(title || '').trim() || '未命名物理科研笔记';
    const nowIso = new Date().toISOString();

    const localNote = {
      id: `local-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      title: cleanTitle,
      topicId: String(topicId || '').trim(),
      mode: String(mode || 'theorem').trim(),
      content: cleanContent,
      createdAt: nowIso,
      updatedAt: nowIso,
    };

    state.notes = [localNote, ...state.notes].slice(0, 200);
    persistLocalState();
    notify();

    if (typeof fetch === 'function' && isBackendAvailable()) {
      try {
        const res = await fetch('/api/notes', {
          method: 'POST',
          headers: getApiHeaders({ 'Content-Type': 'application/json' }),
          body: JSON.stringify({
            title: localNote.title,
            topicId: localNote.topicId,
            mode: localNote.mode,
            content: localNote.content,
          }),
        });
        if (res.ok) {
          const data = await res.json().catch(() => null);
          if (data?.ok && data.note) {
            const idx = state.notes.findIndex((n) => n.id === localNote.id);
            if (idx !== -1) {
              state.notes[idx] = {
                ...localNote,
                ...data.note,
                updatedAt: data.note.updatedAt || data.note.createdAt || nowIso,
              };
              persistLocalState();
              notify();
              return state.notes[idx];
            }
          }
        }
      } catch {
        // Keep local note intact
      }
    }

    scheduleCloudSync();
    return localNote;
  },

  async saveNote(opts) {
    return this.saveResearchNote(opts);
  },

  async deleteResearchNote(id) {
    const targetId = String(id ?? '');
    if (!targetId) return;

    state.notes = state.notes.filter((n) => String(n.id) !== targetId);
    persistLocalState();
    notify();

    if (typeof fetch === 'function' && isBackendAvailable() && /^\d+$/.test(targetId)) {
      try {
        await fetch(`/api/notes/${encodeURIComponent(targetId)}`, {
          method: 'DELETE',
          headers: getApiHeaders(),
        });
      } catch {
        // ignore network errors
      }
    }
    scheduleCloudSync();
  },

  async deleteNote(id) {
    return this.deleteResearchNote(id);
  },

  addAiHistory({ mode = 'intuition', topicId = '', title = '', contextLabel = '', prompt = '', model = '', messages = [] } = {}) {
    const normalizedMessages = Array.isArray(messages) && messages.length > 0
      ? messages.slice(-24)
      : prompt
        ? [{ role: 'user', content: String(prompt) }]
        : [];
    if (normalizedMessages.length === 0) return;
    const entry = {
      id: `ai-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      mode: String(mode || 'intuition'),
      topicId: String(topicId || ''),
      title: String(title || contextLabel || ''),
      contextLabel: String(contextLabel || title || ''),
      model: String(model || ''),
      messages: normalizedMessages,
      createdAt: new Date().toISOString(),
    };
    state.aiHistory = [entry, ...state.aiHistory].slice(0, 30);
    persistLocalState();
    notify();
    scheduleCloudSync();
    return entry;
  },

  exportBackupJson() {
    const learningMode = getCoreLearningMode();
    const snapshotState = {
      ...state,
      preferences: {
        ...(state.preferences || {}),
        learningMode,
      },
    };
    return JSON.stringify(
      {
        app: 'quantaforge',
        version: '3.0',
        learningMode,
        exportedAt: new Date().toISOString(),
        state: snapshotState,
      },
      null,
      2
    );
  },

  exportJson() {
    return this.exportBackupJson();
  },

  importBackupJson(raw) {
    try {
      const parsed = typeof raw === 'string' ? JSON.parse(raw) : raw;
      const incoming = parsed?.state && typeof parsed.state === 'object' ? parsed.state : parsed;
      if (!incoming || typeof incoming !== 'object') return false;
      const hasKnownKeys =
        'masteredTopics' in incoming ||
        'questionStats' in incoming ||
        'srs' in incoming ||
        'notes' in incoming ||
        'aiHistory' in incoming ||
        'preferences' in incoming;
      if (!hasKnownKeys) return false;

      const importedMode = incoming.preferences?.learningMode ?? parsed?.learningMode;
      state = mergeStates(state, incoming);
      if (importedMode) {
        const norm = setCoreLearningMode(importedMode, { persist: true, silent: false, source: 'import-backup' });
        state.preferences = { ...(state.preferences || {}), learningMode: norm };
      }
      persistLocalState();
      notify();
      this.syncToCloud().catch(() => {});
      return true;
    } catch {
      return false;
    }
  },

  importJson(text) {
    return this.importBackupJson(text);
  },

  async syncToCloud() {
    if (typeof fetch !== 'function' || !isBackendAvailable()) {
      return false;
    }
    try {
      const res = await fetch('/api/state', {
        method: 'PUT',
        headers: getApiHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({ state }),
      });
      if (!res.ok) return false;
      const data = await res.json().catch(() => null);
      return Boolean(data?.ok);
    } catch {
      return false;
    }
  },

  async syncWithCloud() {
    return this.syncToCloud();
  },

  resetAll() {
    state = createEmptyState();
    persistLocalState();
    notify();
    scheduleCloudSync();
  },
};
