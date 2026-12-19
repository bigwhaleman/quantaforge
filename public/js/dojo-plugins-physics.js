// 格物天枢 · QuantaForge V3.3 — 物理与工程第一性原理道场五类新题型插件
// 注册 'fermi_order' | 'dim_scaling_audit' | 'limit_boundary_diag' | 'model_reduction' | 'coupling_bottleneck'
// 纯前端确定性判分，兼容 dojo-engine.js 的 callbacks 与独立 (onChange, mathRender) 调用

import { registerQuestionKind } from './core/dojo-engine.js';
import { renderLatex, renderMarkdownMath } from './math-render.js';

const DIM_NAMES = ['M', 'L', 'T', 'Q', 'Θ'];
const OPTION_LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'];

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function resolveHooks(callbacksOrOnChange, mathRenderArg) {
  const isFn = typeof callbacksOrOnChange === 'function';
  const callbacks = isFn
    ? {
        onChange: typeof callbacksOrOnChange.onChange === 'function'
          ? callbacksOrOnChange.onChange
          : callbacksOrOnChange,
        onSubmit: typeof callbacksOrOnChange.onSubmit === 'function'
          ? callbacksOrOnChange.onSubmit
          : null,
        mathRender: typeof callbacksOrOnChange.mathRender === 'function'
          ? callbacksOrOnChange.mathRender
          : null,
      }
    : (callbacksOrOnChange || {});
  const customMath = typeof mathRenderArg === 'function'
    ? mathRenderArg
    : typeof callbacks.mathRender === 'function'
      ? callbacks.mathRender
      : null;

  const renderText = (text) => {
    const s = String(text ?? '');
    if (!s) return '';
    if (customMath) {
      try {
        return customMath(s);
      } catch {
        // fallback below
      }
    }
    try {
      if (s.includes('$') || s.includes('\\(') || s.includes('\\[')) {
        return renderMarkdownMath(s);
      }
    } catch {
      // fallback below
    }
    return escapeHtml(s);
  };

  const renderMathExpr = (latex, displayMode = false) => {
    const s = String(latex ?? '').trim();
    if (!s) return '';
    if (customMath) {
      try {
        return customMath(displayMode ? `$$${s}$$` : `$${s}$`);
      } catch {
        // fallback below
      }
    }
    try {
      return renderLatex(s, displayMode);
    } catch {
      return `<code>${escapeHtml(s)}</code>`;
    }
  };

  return {
    onChange: typeof callbacks.onChange === 'function' ? callbacks.onChange : null,
    onSubmit: typeof callbacks.onSubmit === 'function' ? callbacks.onSubmit : null,
    renderText,
    renderMathExpr,
  };
}

function fmtNum(v, digits = 2) {
  const n = Number(v);
  if (!Number.isFinite(n)) return '0';
  const rounded = Math.abs(n) < 1e-9 ? 0 : Number(n.toFixed(digits));
  return String(rounded);
}

function formatSciFromLog10(expVal) {
  const n = Number(expVal);
  if (!Number.isFinite(n)) return '—';
  const k = Math.floor(n);
  const frac = n - k;
  const mant = Math.pow(10, frac);
  const mantStr = mant >= 9.95 ? '1.0' : mant.toFixed(1);
  const finalK = mant >= 9.95 ? k + 1 : k;
  return `${mantStr} × 10^(${finalK})`;
}

// ============================================================================
// 1. Plugin A: fermi_order (费米量级估算)
// ============================================================================

function extractFermiExp(response) {
  if (typeof response === 'number' && Number.isFinite(response)) return response;
  if (typeof response === 'string' && response.trim() !== '') {
    const n = Number(response);
    if (Number.isFinite(n)) return n;
  }
  if (response && typeof response === 'object') {
    for (const key of ['exponent', 'exp', 'log10', 'userExp', 'value']) {
      if (response[key] !== undefined && response[key] !== null && response[key] !== '') {
        const n = Number(response[key]);
        if (Number.isFinite(n)) return n;
      }
    }
  }
  return NaN;
}

export function gradeFermiOrder(q, response) {
  const userExp = extractFermiExp(response);
  const trueLog10 = Number(q.trueLog10 ?? 0);
  const tol = Number.isFinite(Number(q.toleranceDex)) ? Math.max(0.1, Number(q.toleranceDex)) : 1.0;
  const trapTag = String(q.trapTag || 'fermi-order');
  const capabilityDim = q.capabilityDim || 'scaling';

  if (!Number.isFinite(userExp)) {
    return {
      isCorrect: false,
      correct: false,
      score: 0,
      grade: 'fail',
      errorMag: 99,
      diagnostic: '尚未输入或拖动有效的数量级指数（10^n）。',
      trapTag,
      srsQuality: 1,
      capabilityDim,
      details: { userExp: null, trueLog10 },
    };
  }

  const delta = userExp - trueLog10;
  const absErr = Math.abs(delta);
  const dirLabel = delta > 0.05 ? '偏高' : delta < -0.05 ? '偏低' : '精确吻合';
  const factorStr = absErr < 4 ? `约 ${Math.pow(10, absErr).toFixed(1)} 倍` : `约 10^(${absErr.toFixed(1)}) 倍`;

  if (absErr <= tol) {
    const isGold = absErr <= Math.max(0.35, tol * 0.45);
    const srsQuality = isGold ? 5 : 4;
    const diagnostic = isGold
      ? `精准命中！你的估算 10^(${fmtNum(userExp, 2)}) 与真实值 10^(${fmtNum(trueLog10, 2)}) 仅差 ${absErr.toFixed(2)} 个数量级。`
      : `量级正确！估算 10^(${fmtNum(userExp, 2)}) 落在 ±${tol} dex 容差内（相对真实值 10^(${fmtNum(trueLog10, 2)}) ${dirLabel} ${absErr.toFixed(2)} dex，${factorStr}）。`;
    return {
      isCorrect: true,
      correct: true,
      score: 1,
      grade: isGold ? 'gold' : 'pass',
      errorMag: Number(absErr.toFixed(3)),
      diagnostic,
      trapTag,
      srsQuality,
      capabilityDim,
      details: { userExp, trueLog10, deltaDex: Number(delta.toFixed(3)) },
    };
  }

  if (absErr <= tol + 1.0) {
    return {
      isCorrect: false,
      correct: false,
      score: 0.5,
      grade: 'fail',
      errorMag: Number(absErr.toFixed(3)),
      diagnostic: `接近但略有偏置：估算 10^(${fmtNum(userExp, 2)}) 比真实量级 10^(${fmtNum(trueLog10, 2)}) ${dirLabel}了 ${absErr.toFixed(2)} 个数量级（${factorStr}），建议核对拆解链中的幂次相减。`,
      trapTag,
      srsQuality: 3,
      capabilityDim,
      details: { userExp, trueLog10, deltaDex: Number(delta.toFixed(3)) },
    };
  }

  return {
    isCorrect: false,
    correct: false,
    score: 0,
    grade: 'fail',
    errorMag: Number(absErr.toFixed(3)),
    diagnostic: `量级偏离较大：估算 10^(${fmtNum(userExp, 2)}) 比真实量级 10^(${fmtNum(trueLog10, 2)}) ${dirLabel}了 ${absErr.toFixed(2)} 个数量级（${factorStr}），请逐项核对常数数量级与单位换算。`,
    trapTag,
    srsQuality: 1,
    capabilityDim,
    details: { userExp, trueLog10, deltaDex: Number(delta.toFixed(3)) },
  };
}

function renderFermiOrder(containerEl, q, state = {}, callbacksOrOnChange = {}, mathRenderArg = null) {
  const { onChange, onSubmit, renderText } = resolveHooks(callbacksOrOnChange, mathRenderArg);
  const minExp = Number.isFinite(Number(q.sliderMinExp)) ? Number(q.sliderMinExp) : -12;
  const maxExp = Number.isFinite(Number(q.sliderMaxExp)) ? Number(q.sliderMaxExp) : 12;
  const midExp = Math.round((minExp + maxExp) / 2);
  const answered = Boolean(state.answered || state.locked);

  let curExp = extractFermiExp(state.response);
  if (!Number.isFinite(curExp)) curExp = midExp;
  curExp = Math.max(minExp, Math.min(maxExp, curExp));

  const constantsHtml = Array.isArray(q.givenConstants) && q.givenConstants.length
    ? `<div class="fp-dim-balance" style="margin-bottom:4px;">${q.givenConstants.map((c) => `<span class="fp-dim-chip">${renderText(c)}</span>`).join('')}</div>`
    : '';

  const gradeRes = answered ? gradeFermiOrder(q, curExp) : null;

  containerEl.innerHTML = `
    <div class="fp-dojo-stage af-fp-fermi">
      <div class="fp-fermi-scenario">${renderText(q.scenario || q.stem)}</div>
      ${constantsHtml}
      <div class="fp-fermi-ctrl">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">
          <span style="font-size:12.5px;font-weight:600;color:var(--af-ink-2);">目标估算：${escapeHtml(q.targetQuantity || '')}${q.unit ? ` (${escapeHtml(q.unit)})` : ''}</span>
          <span class="fp-fermi-readout" data-fermi-readout>10^(${fmtNum(curExp, 1)}) ≈ ${escapeHtml(formatSciFromLog10(curExp))}${q.unit ? ` ${escapeHtml(q.unit)}` : ''}</span>
        </div>
        <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
          <span style="font-size:11px;font-family:var(--af-font-mono);color:var(--af-ink-3);">10^(${minExp})</span>
          <input type="range" class="fp-poe-range" style="flex:1;min-width:160px;" data-fermi-slider min="${minExp}" max="${maxExp}" step="0.1" value="${curExp}" ${answered ? 'disabled' : ''} aria-label="对数数量级滑块" />
          <span style="font-size:11px;font-family:var(--af-font-mono);color:var(--af-ink-3);">10^(${maxExp})</span>
        </div>
        <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
          <label style="font-size:12px;color:var(--af-ink-2);">或直接键入指数 n（表示 10^n）：</label>
          <input type="number" step="0.1" min="${minExp - 5}" max="${maxExp + 5}" value="${fmtNum(curExp, 1)}" data-fermi-input ${answered ? 'disabled' : ''} style="width:92px;padding:4px 8px;border-radius:6px;border:1px solid var(--af-border-strong);background:var(--af-surface);color:var(--af-ink);font-family:var(--af-font-mono);font-size:13px;" />
          <span style="font-size:11.5px;color:var(--af-ink-3);">满分容差 ±${q.toleranceDex ?? 1.0} dex</span>
        </div>
      </div>
      ${q.scalingHint ? `<details style="font-size:12px;color:var(--af-ink-2);"><summary style="cursor:pointer;font-weight:600;">💡 标度估算脚手架提示</summary><div style="margin-top:6px;">${renderText(q.scalingHint)}</div></details>` : ''}
      ${!answered && onSubmit ? `<div style="display:flex;justify-content:flex-end;"><button type="button" class="fp-poe-submit" data-fermi-submit>提交数量级估算</button></div>` : ''}
      ${gradeRes ? `
        <div class="fp-grade-banner ${gradeRes.correct ? (gradeRes.grade === 'gold' ? 'is-gold' : 'is-pass') : 'is-fail'}">${escapeHtml(gradeRes.diagnostic)}</div>
        ${Array.isArray(q.derivationSteps) && q.derivationSteps.length ? `
          <div class="fp-limit-slot">
            <div class="fp-limit-slot-label">费米数量级拆解链</div>
            <ol style="margin:0;padding-left:18px;font-size:12.5px;line-height:1.6;">
              ${q.derivationSteps.map((st) => `<li>${renderText(st)}</li>`).join('')}
            </ol>
          </div>
        ` : ''}
      ` : ''}
    </div>
  `;

  const slider = containerEl.querySelector('[data-fermi-slider]');
  const numInput = containerEl.querySelector('[data-fermi-input]');
  const readout = containerEl.querySelector('[data-fermi-readout]');
  const submitBtn = containerEl.querySelector('[data-fermi-submit]');

  const emitChange = (val) => {
    curExp = val;
    if (readout) {
      readout.textContent = `10^(${fmtNum(curExp, 1)}) ≈ ${formatSciFromLog10(curExp)}${q.unit ? ` ${q.unit}` : ''}`;
    }
    if (onChange) onChange({ exponent: curExp });
  };

  const onSliderInput = () => {
    const v = Number(slider.value);
    if (!Number.isFinite(v)) return;
    if (numInput) numInput.value = fmtNum(v, 1);
    emitChange(v);
  };

  const onNumInput = () => {
    const v = Number(numInput.value);
    if (!Number.isFinite(v)) return;
    if (slider) slider.value = String(Math.max(minExp, Math.min(maxExp, v)));
    emitChange(v);
  };

  const onSubmitClick = () => {
    if (answered || !onSubmit) return;
    onSubmit({ exponent: curExp });
  };

  if (slider) slider.addEventListener('input', onSliderInput);
  if (numInput) numInput.addEventListener('input', onNumInput);
  if (submitBtn) submitBtn.addEventListener('click', onSubmitClick);

  return () => {
    if (slider) slider.removeEventListener('input', onSliderInput);
    if (numInput) numInput.removeEventListener('input', onNumInput);
    if (submitBtn) submitBtn.removeEventListener('click', onSubmitClick);
  };
}

// ============================================================================
// 2. Plugin B: dim_scaling_audit (量纲与标度律排雷 / 幂指数配平)
// ============================================================================

function computeDimVector(baseVars, exponentsMap) {
  const vec = [0, 0, 0, 0, 0];
  for (const v of baseVars || []) {
    const e = Number(exponentsMap?.[v.sym] ?? 0);
    const dim = Array.isArray(v.dim) ? v.dim : [0, 0, 0, 0, 0];
    for (let k = 0; k < 5; k += 1) {
      vec[k] += e * Number(dim[k] || 0);
    }
  }
  return vec.map((x) => (Math.abs(x) < 1e-9 ? 0 : Number(x.toFixed(6))));
}

export function gradeDimScalingAudit(q, response) {
  const trapTag = String(q.trapTag || 'dim-scaling-audit');
  const capabilityDim = q.capabilityDim || 'scaling';
  const mode = q.auditMode || (Array.isArray(q.candidates) && q.candidates.length ? 'pick_valid' : 'exponent_fit');

  if (mode === 'pick_valid') {
    const chosenId = typeof response === 'string'
      ? response
      : String(response?.selectedId ?? response?.candidateId ?? response?.id ?? '');
    const correctId = String(q.correctId ?? '');
    const isCorrect = chosenId !== '' && chosenId === correctId;
    const chosenCand = (q.candidates || []).find((c) => String(c.id) === chosenId);
    const rightCand = (q.candidates || []).find((c) => String(c.id) === correctId);

    const diagnostic = isCorrect
      ? `量纲核验通过！${rightCand?.dimCheck || '该候选式量纲严格自洽。'}`
      : chosenCand
        ? `量纲排雷失败：所选公式存在量纲缺陷（${chosenCand.dimCheck || '与目标物理量纲不匹配'}）。`
        : '尚未选择候选公式。';

    return {
      isCorrect,
      correct: isCorrect,
      score: isCorrect ? 1 : 0,
      grade: isCorrect ? 'gold' : 'fail',
      errorMag: isCorrect ? 0 : 1,
      diagnostic,
      trapTag,
      srsQuality: isCorrect ? 5 : 1,
      capabilityDim,
      details: { auditMode: 'pick_valid', chosenId, correctId },
    };
  }

  // exponent_fit deterministic dimensional vector check
  const baseVars = Array.isArray(q.baseVars) ? q.baseVars : [];
  const targetDim = Array.isArray(q.targetDim) ? q.targetDim.map((x) => Number(x || 0)) : [0, 0, 0, 0, 0];
  const expInput = (response && typeof response === 'object' && response.exponents && typeof response.exponents === 'object')
    ? response.exponents
    : (response && typeof response === 'object' ? response : {});

  const userExps = {};
  for (const v of baseVars) {
    const n = Number(expInput[v.sym]);
    userExps[v.sym] = Number.isFinite(n) ? n : 0;
  }

  const actualDim = computeDimVector(baseVars, userExps);
  const residuals = [];
  let l1Err = 0;
  let activeCount = 0;
  let matchedActive = 0;

  for (let k = 0; k < 5; k += 1) {
    const usedInAny = targetDim[k] !== 0 || actualDim[k] !== 0 || baseVars.some((v) => Number(v.dim?.[k] || 0) !== 0);
    const diff = Number((actualDim[k] - targetDim[k]).toFixed(4));
    l1Err += Math.abs(diff);
    if (usedInAny) {
      activeCount += 1;
      if (Math.abs(diff) < 1e-5) {
        matchedActive += 1;
      } else {
        residuals.push(`[${DIM_NAMES[k]}] 残差 ${diff > 0 ? '+' : ''}${fmtNum(diff, 2)}`);
      }
    }
  }

  const dimBalanced = l1Err < 1e-4;
  // Also guard against degenerate trivial match if expectedExponents is provided and rank < vars
  let expMatched = dimBalanced;
  if (dimBalanced && q.expectedExponents && typeof q.expectedExponents === 'object') {
    const exactExpOk = Object.entries(q.expectedExponents).every(([sym, expected]) => {
      const u = Number(userExps[sym] ?? 0);
      return Math.abs(u - Number(expected)) < 1e-4;
    });
    expMatched = exactExpOk || dimBalanced;
  }

  if (expMatched) {
    return {
      isCorrect: true,
      correct: true,
      score: 1,
      grade: 'gold',
      errorMag: 0,
      diagnostic: `量纲矩阵完全配平！各基本量纲 [M, L, T, Q, Θ] 残差均为 0，成功导出 ${q.targetName || '目标物理量'} 的标度律。`,
      trapTag,
      srsQuality: 5,
      capabilityDim,
      details: { auditMode: 'exponent_fit', userExps, actualDim, targetDim, residuals: [] },
    };
  }

  const partialScore = activeCount > 0 ? Number(((matchedActive / activeCount) * 0.5).toFixed(3)) : 0;
  return {
    isCorrect: false,
    correct: false,
    score: partialScore,
    grade: 'fail',
    errorMag: Number(l1Err.toFixed(3)),
    diagnostic: `量纲尚未配平：${residuals.join('，')}。请继续调节幂指数直到全部基本量纲芯片变绿。`,
    trapTag,
    srsQuality: matchedActive >= Math.max(1, activeCount - 1) ? 3 : 1,
    capabilityDim,
    details: { auditMode: 'exponent_fit', userExps, actualDim, targetDim, residuals },
  };
}

function renderDimScalingAudit(containerEl, q, state = {}, callbacksOrOnChange = {}, mathRenderArg = null) {
  const { onChange, onSubmit, renderText, renderMathExpr } = resolveHooks(callbacksOrOnChange, mathRenderArg);
  const answered = Boolean(state.answered || state.locked);
  const mode = q.auditMode || (Array.isArray(q.candidates) && q.candidates.length ? 'pick_valid' : 'exponent_fit');

  if (mode === 'pick_valid') {
    let selectedId = typeof state.response === 'string'
      ? state.response
      : String(state.response?.selectedId ?? state.response?.candidateId ?? '');
    const candidates = Array.isArray(q.candidates) ? q.candidates : [];
    const gradeRes = answered ? gradeDimScalingAudit(q, selectedId) : null;

    containerEl.innerHTML = `
      <div class="fp-dojo-stage af-fp-dim-pick">
        <div class="fp-dim-prompt">${renderText(q.prompt || q.stem)}</div>
        <div class="fp-mcq-list" role="radiogroup" aria-label="候选公式量纲排雷">
          ${candidates
            .map((cand, idx) => {
              const letter = OPTION_LETTERS[idx] || String(idx + 1);
              let cls = 'fp-mcq-opt';
              if (answered) {
                if (String(cand.id) === String(q.correctId)) cls += ' is-correct';
                else if (String(cand.id) === selectedId) cls += ' is-wrong';
              } else if (String(cand.id) === selectedId) {
                cls += ' is-selected';
              }
              return `
                <button type="button" class="${cls}" data-dim-cand="${escapeHtml(cand.id)}" ${answered ? 'disabled' : ''}>
                  <span class="fp-mcq-letter">${letter}</span>
                  <span class="fp-mcq-text" style="display:flex;flex-direction:column;gap:4px;">
                    <span>${renderMathExpr(cand.latex, false)}</span>
                    ${answered && cand.dimCheck ? `<span style="font-size:11.5px;color:var(--af-ink-2);">核验：${escapeHtml(cand.dimCheck)}</span>` : ''}
                  </span>
                </button>
              `;
            })
            .join('')}
        </div>
        ${!answered && onSubmit ? `<div style="display:flex;justify-content:flex-end;"><button type="button" class="fp-poe-submit" data-dim-pick-submit ${selectedId ? '' : 'disabled'}>确认量纲排雷结论</button></div>` : ''}
        ${gradeRes ? `<div class="fp-grade-banner ${gradeRes.correct ? 'is-gold' : 'is-fail'}">${escapeHtml(gradeRes.diagnostic)}</div>` : ''}
      </div>
    `;

    const handleClick = (e) => {
      if (answered) return;
      const btn = e.target?.closest?.('[data-dim-cand]');
      if (btn) {
        selectedId = btn.getAttribute('data-dim-cand') || '';
        containerEl.querySelectorAll('[data-dim-cand]').forEach((b) =>
          b.classList.toggle('is-selected', b.getAttribute('data-dim-cand') === selectedId)
        );
        const sub = containerEl.querySelector('[data-dim-pick-submit]');
        if (sub) sub.disabled = !selectedId;
        if (onChange) onChange({ selectedId });
        return;
      }
      if (e.target?.closest?.('[data-dim-pick-submit]') && selectedId && onSubmit) {
        onSubmit({ selectedId });
      }
    };

    containerEl.addEventListener('click', handleClick);
    return () => containerEl.removeEventListener('click', handleClick);
  }

  // exponent_fit interactive matrix UI
  const baseVars = Array.isArray(q.baseVars) ? q.baseVars : [];
  const targetDim = Array.isArray(q.targetDim) ? q.targetDim.map((x) => Number(x || 0)) : [0, 0, 0, 0, 0];
  const initMap = (state.response && typeof state.response === 'object')
    ? (state.response.exponents || state.response)
    : {};
  const exponents = {};
  for (const v of baseVars) {
    const n = Number(initMap[v.sym]);
    exponents[v.sym] = Number.isFinite(n) ? n : 0;
  }

  const activeDimIndices = [];
  for (let k = 0; k < 5; k += 1) {
    if (targetDim[k] !== 0 || baseVars.some((v) => Number(v.dim?.[k] || 0) !== 0)) {
      activeDimIndices.push(k);
    }
  }

  const buildDimChipsHtml = () => {
    const actual = computeDimVector(baseVars, exponents);
    return activeDimIndices
      .map((k) => {
        const diff = actual[k] - targetDim[k];
        const ok = Math.abs(diff) < 1e-5;
        return `<span class="fp-dim-chip ${ok ? 'is-matched' : 'is-mismatch'}">[${DIM_NAMES[k]}] 当前 ${fmtNum(actual[k], 2)} / 目标 ${fmtNum(targetDim[k], 2)}</span>`;
      })
      .join('');
  };

  const gradeRes = answered ? gradeDimScalingAudit(q, { exponents }) : null;

  containerEl.innerHTML = `
    <div class="fp-dojo-stage af-fp-dim-exp">
      <div class="fp-dim-prompt">${renderText(q.prompt || q.stem)}</div>
      <div class="fp-dim-matrix">
        ${baseVars
          .map((v, idx) => {
            const min = v.min ?? -3;
            const max = v.max ?? 3;
            const step = v.step ?? 0.5;
            const cur = exponents[v.sym];
            const dimLabel = DIM_NAMES.map((dn, k) => {
              const p = Number(v.dim?.[k] || 0);
              return p === 0 ? '' : (p === 1 ? dn : `${dn}^${p}`);
            }).filter(Boolean).join('·') || '1';
            return `
              <div class="fp-dim-factor" data-var-idx="${idx}">
                <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;">
                  <span>${renderMathExpr(v.sym, false)} <small style="color:var(--af-ink-3);">${escapeHtml(v.name || '')}</small></span>
                  <strong style="font-family:var(--af-font-mono);color:var(--af-accent);" data-exp-val="${idx}">${fmtNum(cur, 2)}</strong>
                </div>
                <div style="font-size:11px;font-family:var(--af-font-mono);color:var(--af-ink-3);">量纲 [${escapeHtml(dimLabel)}]</div>
                <input type="range" class="fp-poe-range" data-exp-slider="${idx}" min="${min}" max="${max}" step="${step}" value="${cur}" ${answered ? 'disabled' : ''} />
              </div>
            `;
          })
          .join('')}
      </div>
      <div style="display:flex;flex-direction:column;gap:6px;">
        <div style="font-size:12px;font-weight:600;color:var(--af-ink-2);">实时量纲向量检验（${escapeHtml(q.targetName || '目标物理量')}）：</div>
        <div class="fp-dim-balance" data-dim-balance>${buildDimChipsHtml()}</div>
      </div>
      ${!answered && onSubmit ? `<div style="display:flex;justify-content:flex-end;"><button type="button" class="fp-poe-submit" data-dim-exp-submit>提交量纲配平验算</button></div>` : ''}
      ${gradeRes ? `<div class="fp-grade-banner ${gradeRes.correct ? 'is-gold' : 'is-fail'}">${escapeHtml(gradeRes.diagnostic)}</div>` : ''}
    </div>
  `;

  const balanceEl = containerEl.querySelector('[data-dim-balance]');
  const onInput = (e) => {
    if (answered) return;
    const sl = e.target?.closest?.('[data-exp-slider]');
    if (!sl) return;
    const idx = Number(sl.getAttribute('data-exp-slider'));
    const v = baseVars[idx];
    if (!v) return;
    const val = Number(sl.value);
    if (!Number.isFinite(val)) return;
    exponents[v.sym] = val;
    const valEl = containerEl.querySelector(`[data-exp-val="${idx}"]`);
    if (valEl) valEl.textContent = fmtNum(val, 2);
    if (balanceEl) balanceEl.innerHTML = buildDimChipsHtml();
    if (onChange) onChange({ exponents: { ...exponents } });
  };

  const onClick = (e) => {
    if (answered) return;
    if (e.target?.closest?.('[data-dim-exp-submit]') && onSubmit) {
      onSubmit({ exponents: { ...exponents } });
    }
  };

  containerEl.addEventListener('input', onInput);
  containerEl.addEventListener('click', onClick);
  return () => {
    containerEl.removeEventListener('input', onInput);
    containerEl.removeEventListener('click', onClick);
  };
}

// ============================================================================
// 3. Plugin C: limit_boundary_diag (极限退化与失效边界诊断)
// ============================================================================

export function gradeLimitBoundaryDiag(q, response) {
  const trapTag = String(q.trapTag || 'limit-boundary-diag');
  const capabilityDim = q.capabilityDim || 'falsification';
  const limitCases = Array.isArray(q.limitCases) ? q.limitCases : [];
  const respObj = response && typeof response === 'object' ? response : {};
  const limitAnswers = respObj.limitAnswers || respObj.limits || {};
  const failureId = respObj.failureId !== undefined ? String(respObj.failureId) : String(respObj.failure ?? '');

  let limitRight = 0;
  const wrongLimitIds = [];
  for (const lc of limitCases) {
    const picked = String(limitAnswers[lc.id] ?? '');
    if (picked !== '' && picked === String(lc.correctId)) {
      limitRight += 1;
    } else {
      wrongLimitIds.push(lc.id);
    }
  }

  const hasFailureStage = Boolean(q.correctFailureId && Array.isArray(q.failureOptions) && q.failureOptions.length);
  const failureRight = hasFailureStage ? (failureId !== '' && failureId === String(q.correctFailureId)) : true;

  const totalSlots = limitCases.length + (hasFailureStage ? 1 : 0);
  const totalRight = limitRight + (hasFailureStage && failureRight ? 1 : 0);
  const isCorrect = totalSlots > 0 && totalRight === totalSlots;
  const score = totalSlots > 0 ? Number((totalRight / totalSlots).toFixed(3)) : 0;

  let diagnostic = '';
  let srsQuality = 1;
  if (isCorrect) {
    diagnostic = `双段物理体检全过！你精准推导了全部 ${limitCases.length} 组渐近退化极限，并准确锁定了该理论模型的失效边界。`;
    srsQuality = 5;
  } else if (totalRight > 0) {
    const issues = [];
    if (wrongLimitIds.length > 0) issues.push(`退化极限环节答错 ${wrongLimitIds.length}/${limitCases.length} 项`);
    if (hasFailureStage && !failureRight) issues.push('理论失效边界判据定位失误');
    diagnostic = `部分命中（${totalRight}/${totalSlots}）：${issues.join('；')}。建议重点复盘对应量纲比值在极端条件下的主导项切换。`;
    srsQuality = totalRight >= totalSlots - 1 ? 3 : 1;
  } else {
    diagnostic = `双段诊断均未命中（0/${totalSlots}）：请分别从极限渐近展开与核心假设失效判据重新审视该物理模型。`;
    srsQuality = 1;
  }

  return {
    isCorrect,
    correct: isCorrect,
    score,
    grade: isCorrect ? 'gold' : 'fail',
    errorMag: Number((1 - score).toFixed(3)),
    diagnostic,
    trapTag,
    srsQuality,
    capabilityDim,
    details: { limitRight, totalLimits: limitCases.length, failureRight, wrongLimitIds },
  };
}

function renderLimitBoundaryDiag(containerEl, q, state = {}, callbacksOrOnChange = {}, mathRenderArg = null) {
  const { onChange, onSubmit, renderText, renderMathExpr } = resolveHooks(callbacksOrOnChange, mathRenderArg);
  const answered = Boolean(state.answered || state.locked);
  const limitCases = Array.isArray(q.limitCases) ? q.limitCases : [];
  const failureOptions = Array.isArray(q.failureOptions) ? q.failureOptions : [];

  const initResp = state.response && typeof state.response === 'object' ? state.response : {};
  const limitAnswers = { ...(initResp.limitAnswers || initResp.limits || {}) };
  let failureId = initResp.failureId !== undefined ? String(initResp.failureId) : String(initResp.failure ?? '');

  const isReadyToSubmit = () =>
    limitCases.every((lc) => Boolean(limitAnswers[lc.id])) && (failureOptions.length === 0 || Boolean(failureId));

  const gradeRes = answered ? gradeLimitBoundaryDiag(q, { limitAnswers, failureId }) : null;

  const renderSlotOptions = (options, pickedId, correctId, dataAttr, slotId = '') =>
    `<div class="fp-mcq-list">
      ${options
        .map((opt, idx) => {
          const letter = OPTION_LETTERS[idx] || String(idx + 1);
          let cls = 'fp-mcq-opt';
          if (answered) {
            if (String(opt.id) === String(correctId)) cls += ' is-correct';
            else if (String(opt.id) === String(pickedId)) cls += ' is-wrong';
          } else if (String(opt.id) === String(pickedId)) {
            cls += ' is-selected';
          }
          return `
            <button type="button" class="${cls}" ${dataAttr}="${escapeHtml(opt.id)}" ${slotId ? `data-slot-id="${escapeHtml(slotId)}"` : ''} ${answered ? 'disabled' : ''}>
              <span class="fp-mcq-letter">${letter}</span>
              <span class="fp-mcq-text">${renderText(opt.label)}</span>
            </button>
          `;
        })
        .join('')}
    </div>`;

  containerEl.innerHTML = `
    <div class="fp-dojo-stage af-fp-limit-diag">
      ${q.modelExprLatex ? `<div style="padding:10px 12px;border-radius:8px;background:var(--af-surface-2);border:1px solid var(--af-border-strong);overflow-x:auto;">${renderMathExpr(q.modelExprLatex, true)}</div>` : ''}
      ${q.regimePrompt ? `<div style="font-size:13px;color:var(--af-ink-2);">${renderText(q.regimePrompt)}</div>` : ''}
      <div class="fp-limit-slots">
        ${limitCases
          .map((lc, idx) => `
            <div class="fp-limit-slot">
              <div class="fp-limit-slot-label">阶段 ${idx + 1} · 极限退化检验：${renderMathExpr(lc.conditionLatex, false)}</div>
              <div style="font-size:13px;color:var(--af-ink);">${renderText(lc.question)}</div>
              ${renderSlotOptions(lc.options || [], limitAnswers[lc.id] || '', lc.correctId, 'data-limit-opt', lc.id)}
            </div>
          `)
          .join('')}
        ${failureOptions.length > 0 ? `
          <div class="fp-limit-slot">
            <div class="fp-limit-slot-label">终极诊断 · 理论失效边界定位</div>
            <div style="font-size:13px;color:var(--af-ink);">${renderText(q.failureCriterionPrompt)}</div>
            ${renderSlotOptions(failureOptions, failureId, q.correctFailureId, 'data-failure-opt')}
          </div>
        ` : ''}
      </div>
      ${!answered && onSubmit ? `<div style="display:flex;justify-content:flex-end;"><button type="button" class="fp-poe-submit" data-limit-submit ${isReadyToSubmit() ? '' : 'disabled'}>提交双段体检诊断</button></div>` : ''}
      ${gradeRes ? `<div class="fp-grade-banner ${gradeRes.correct ? 'is-gold' : 'is-fail'}">${escapeHtml(gradeRes.diagnostic)}</div>` : ''}
    </div>
  `;

  const syncSubmitBtn = () => {
    const sub = containerEl.querySelector('[data-limit-submit]');
    if (sub) sub.disabled = !isReadyToSubmit();
  };

  const handleClick = (e) => {
    if (answered) return;
    const limBtn = e.target?.closest?.('[data-limit-opt]');
    if (limBtn) {
      const slotId = limBtn.getAttribute('data-slot-id') || '';
      const optId = limBtn.getAttribute('data-limit-opt') || '';
      if (slotId) {
        limitAnswers[slotId] = optId;
        containerEl.querySelectorAll(`[data-limit-opt][data-slot-id="${slotId}"]`).forEach((b) =>
          b.classList.toggle('is-selected', b.getAttribute('data-limit-opt') === optId)
        );
        syncSubmitBtn();
        if (onChange) onChange({ limitAnswers: { ...limitAnswers }, failureId });
      }
      return;
    }

    const failBtn = e.target?.closest?.('[data-failure-opt]');
    if (failBtn) {
      failureId = failBtn.getAttribute('data-failure-opt') || '';
      containerEl.querySelectorAll('[data-failure-opt]').forEach((b) =>
        b.classList.toggle('is-selected', b.getAttribute('data-failure-opt') === failureId)
      );
      syncSubmitBtn();
      if (onChange) onChange({ limitAnswers: { ...limitAnswers }, failureId });
      return;
    }

    if (e.target?.closest?.('[data-limit-submit]') && isReadyToSubmit() && onSubmit) {
      onSubmit({ limitAnswers: { ...limitAnswers }, failureId });
    }
  };

  containerEl.addEventListener('click', handleClick);
  return () => containerEl.removeEventListener('click', handleClick);
}

// ============================================================================
// 4. Plugin D: model_reduction (工程降阶与忽略项诊断)
// ============================================================================

const ROLE_LABELS = {
  keep: '保留主导',
  drop: '可忽略',
};

export function gradeModelReduction(q, response) {
  const trapTag = String(q?.trapTag || 'model-reduction');
  const capabilityDim = q?.capabilityDim || 'scaling';
  const terms = Array.isArray(q?.terms) ? q.terms : [];
  const respObj = response && typeof response === 'object' ? response : {};
  const decisions =
    respObj.decisions && typeof respObj.decisions === 'object'
      ? respObj.decisions
      : {};
  const criterionId =
    respObj.criterionId !== undefined && respObj.criterionId !== null
      ? String(respObj.criterionId)
      : respObj.criterion !== undefined && respObj.criterion !== null
        ? String(respObj.criterion)
        : '';

  let termsRight = 0;
  const wrongTermIds = [];
  const termResults = [];

  for (const term of terms) {
    const expected = String(term.role) === 'keep' ? 'keep' : 'drop';
    const picked = String(decisions[term.id] ?? '');
    const right = (picked === 'keep' || picked === 'drop') && picked === expected;
    if (right) {
      termsRight += 1;
    } else {
      wrongTermIds.push(term.id);
    }
    termResults.push({
      id: term.id,
      label: term.label,
      expected,
      picked,
      right,
      ratioNote: term.ratioNote || '',
    });
  }

  const hasCriterion = Boolean(
    q?.correctCriterionId && Array.isArray(q?.criterionOptions) && q.criterionOptions.length > 0
  );
  const criterionRight = hasCriterion
    ? criterionId !== '' && criterionId === String(q.correctCriterionId)
    : true;

  const totalSlots = terms.length + (hasCriterion ? 1 : 0);
  const totalRight = termsRight + (hasCriterion && criterionRight ? 1 : 0);
  const wrongCount = Math.max(0, totalSlots - totalRight);
  const allTermsRight = terms.length > 0 && termsRight === terms.length;
  const isCorrect = totalSlots > 0 && allTermsRight && criterionRight;

  let score = 0;
  let srsQuality = 1;
  let diagnostic = '';

  if (isCorrect) {
    score = 1;
    srsQuality = 5;
    diagnostic = `工程降阶诊断全过！全部 ${terms.length} 项物理效应的量级取舍与决定性无量纲判据均完全精准。`;
  } else if (wrongCount === 1 && totalRight > 0) {
    score = 0.65;
    srsQuality = 3;
    const issue = !criterionRight
      ? '决定性无量纲判据选择有误'
      : `有 1 项物理效应的主导/忽略判定偏差（已对 ${termsRight}/${terms.length} 项）`;
    diagnostic = `接近精准（${totalRight}/${totalSlots}）：${issue}。请对照下方逐项量级核对表复盘无量纲比值。`;
  } else if (totalRight > 0) {
    score = Number(Math.min(0.45, (totalRight / Math.max(1, totalSlots)) * 0.55).toFixed(3));
    srsQuality = 1;
    const issues = [];
    if (wrongTermIds.length > 0) issues.push(`物理项取舍误判 ${wrongTermIds.length}/${terms.length} 项`);
    if (hasCriterion && !criterionRight) issues.push('无量纲主控判据未锁定');
    diagnostic = `降阶偏差较大（${totalRight}/${totalSlots}）：${issues.join('；')}。建议先计算各无量纲数的量级再做舍弃。`;
  } else {
    score = 0;
    srsQuality = 1;
    diagnostic = `降阶诊断未命中（0/${totalSlots}）：尚未完成有效判定或全部判断偏离主控量级，请按给定无量纲参数逐项重新评估。`;
  }

  return {
    isCorrect,
    correct: isCorrect,
    score,
    grade: isCorrect ? 'gold' : 'fail',
    errorMag: Number((1 - score).toFixed(3)),
    diagnostic,
    trapTag,
    srsQuality,
    capabilityDim,
    details: {
      termsRight,
      totalTerms: terms.length,
      criterionRight,
      totalRight,
      totalSlots,
      wrongTermIds,
      termResults,
    },
  };
}

function renderModelReduction(containerEl, q, state = {}, callbacksOrOnChange = {}, mathRenderArg = null) {
  const { onChange, onSubmit, renderText } = resolveHooks(callbacksOrOnChange, mathRenderArg);
  const answered = Boolean(state.answered || state.locked);
  const terms = Array.isArray(q.terms) ? q.terms : [];
  const criterionOptions = Array.isArray(q.criterionOptions) ? q.criterionOptions : [];

  const initResp = state.response && typeof state.response === 'object' ? state.response : {};
  const decisions = { ...(initResp.decisions || {}) };
  let criterionId =
    initResp.criterionId !== undefined && initResp.criterionId !== null
      ? String(initResp.criterionId)
      : initResp.criterion !== undefined && initResp.criterion !== null
        ? String(initResp.criterion)
        : '';

  const isReadyToSubmit = () =>
    terms.every((t) => decisions[t.id] === 'keep' || decisions[t.id] === 'drop') &&
    (criterionOptions.length === 0 || Boolean(criterionId));

  const gradeRes = answered ? gradeModelReduction(q, { decisions, criterionId }) : null;

  const paramsHtml = Array.isArray(q.givenParams) && q.givenParams.length
    ? `<div class="fp-dim-balance" style="margin-bottom:2px;">${q.givenParams
        .map((p) => `<span class="fp-dim-chip">${renderText(p)}</span>`)
        .join('')}</div>`
    : '';

  const buildToggleBtnStyle = (term, role) => {
    const picked = decisions[term.id] || '';
    const expected = String(term.role) === 'keep' ? 'keep' : 'drop';
    if (answered) {
      if (role === expected) {
        return 'border-color:var(--af-emerald);background:var(--af-emerald-soft);color:var(--af-emerald);';
      }
      if (role === picked && picked !== expected) {
        return 'border-color:var(--af-crimson);background:var(--af-crimson-soft);color:var(--af-crimson);';
      }
      return '';
    }
    return '';
  };

  containerEl.innerHTML = `
    <div class="fp-dojo-stage af-fp-model-reduction">
      ${q.scenario ? `<div class="fp-fermi-scenario" style="font-size:13.5px;line-height:1.6;color:var(--af-ink);padding:10px 12px;border-radius:8px;background:var(--af-surface-2);border:1px solid var(--af-border-strong);">${renderText(q.scenario)}</div>` : ''}
      ${paramsHtml}
      <div class="fp-limit-slots">
        <div class="fp-limit-slot">
          <div class="fp-limit-slot-label">步骤 1 · 逐项判定物理效应量级取舍（保留主导 / 可安全忽略）</div>
          <div class="fp-ablation-list" role="group" aria-label="物理效应降阶判定">
            ${terms
              .map((term, idx) => {
                const picked = decisions[term.id] || '';
                const keepActive = !answered && picked === 'keep';
                const dropActive = !answered && picked === 'drop';
                return `
                  <div data-red-row="${escapeHtml(term.id)}" style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;padding:9px 12px;border-radius:8px;border:1px solid var(--af-border-strong);background:var(--af-surface);">
                    <div style="flex:1 1 220px;min-width:0;font-size:13px;line-height:1.5;color:var(--af-ink);">
                      <strong style="font-family:var(--af-font-mono);color:var(--af-ink-3);margin-right:6px;">#${idx + 1}</strong>
                      <span>${renderText(term.label)}</span>
                    </div>
                    <div style="display:inline-flex;align-items:center;gap:6px;flex-shrink:0;" role="group" aria-label="效应 ${idx + 1} 取舍">
                      <button type="button" class="fp-soc-btn ${keepActive ? 'is-active' : ''}" data-red-term="${escapeHtml(term.id)}" data-red-role="keep" aria-pressed="${picked === 'keep'}" style="${buildToggleBtnStyle(term, 'keep')}" ${answered ? 'disabled' : ''}>
                        保留主导
                      </button>
                      <button type="button" class="fp-soc-btn ${dropActive ? 'is-active' : ''}" data-red-term="${escapeHtml(term.id)}" data-red-role="drop" aria-pressed="${picked === 'drop'}" style="${buildToggleBtnStyle(term, 'drop')}" ${answered ? 'disabled' : ''}>
                        可忽略
                      </button>
                    </div>
                  </div>
                `;
              })
              .join('')}
          </div>
        </div>

        ${criterionOptions.length > 0 ? `
          <div class="fp-limit-slot">
            <div class="fp-limit-slot-label">步骤 2 · 锁定唯一决定性无量纲判据</div>
            <div style="font-size:13px;color:var(--af-ink);line-height:1.5;">${renderText(q.criterionPrompt || '决定上述降阶成立的核心无量纲判据是？')}</div>
            <div class="fp-mcq-list" role="radiogroup" aria-label="决定性无量纲判据">
              ${criterionOptions
                .map((opt, idx) => {
                  const letter = OPTION_LETTERS[idx] || String(idx + 1);
                  let cls = 'fp-mcq-opt';
                  if (answered) {
                    if (String(opt.id) === String(q.correctCriterionId)) cls += ' is-correct';
                    else if (String(opt.id) === String(criterionId)) cls += ' is-wrong';
                  } else if (String(opt.id) === String(criterionId)) {
                    cls += ' is-selected';
                  }
                  return `
                    <button type="button" class="${cls}" data-red-crit="${escapeHtml(opt.id)}" ${answered ? 'disabled' : ''}>
                      <span class="fp-mcq-letter">${letter}</span>
                      <span class="fp-mcq-text">${renderText(opt.label)}</span>
                    </button>
                  `;
                })
                .join('')}
            </div>
          </div>
        ` : ''}
      </div>

      ${!answered && onSubmit ? `<div style="display:flex;justify-content:flex-end;"><button type="button" class="fp-poe-submit" data-red-submit ${isReadyToSubmit() ? '' : 'disabled'}>提交工程降阶诊断</button></div>` : ''}

      ${gradeRes ? `
        <div class="fp-grade-banner ${gradeRes.correct ? 'is-gold' : 'is-fail'}">${escapeHtml(gradeRes.diagnostic)}</div>
        <div class="fp-limit-slot" data-red-audit-table>
          <div class="fp-limit-slot-label">逐项量级核对表</div>
          <div style="display:flex;flex-direction:column;gap:6px;">
            ${gradeRes.details.termResults
              .map((tr) => {
                const expectedText = ROLE_LABELS[tr.expected] || tr.expected;
                const pickedText = ROLE_LABELS[tr.picked] || '未作答';
                return `
                  <div style="padding:8px 10px;border-radius:6px;border:1px solid ${tr.right ? 'var(--af-emerald-border)' : 'var(--af-crimson-border)'};background:var(--af-surface);font-size:12.5px;line-height:1.55;display:flex;flex-direction:column;gap:3px;">
                    <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">
                      <strong style="color:var(--af-ink);">${renderText(tr.label)}</strong>
                      <span style="display:inline-flex;align-items:center;gap:6px;flex-shrink:0;">
                        <span class="fp-audit-badge ${tr.expected === 'keep' ? 'fp-audit-ok' : 'fp-audit-gap'}">应${escapeHtml(expectedText)}</span>
                        <span style="font-size:11.5px;font-weight:700;color:${tr.right ? 'var(--af-emerald)' : 'var(--af-crimson)'};">
                          ${tr.right ? '✓ 正确' : `✕ 误判为「${escapeHtml(pickedText)}」`}
                        </span>
                      </span>
                    </div>
                    ${tr.ratioNote ? `<div style="font-size:12px;color:var(--af-ink-2);">量级依据：${renderText(tr.ratioNote)}</div>` : ''}
                  </div>
                `;
              })
              .join('')}
          </div>
        </div>
      ` : ''}
    </div>
  `;

  const syncSubmitBtn = () => {
    const sub = containerEl.querySelector('[data-red-submit]');
    if (sub) sub.disabled = !isReadyToSubmit();
  };

  const handleClick = (e) => {
    if (answered) return;

    const termBtn = e.target?.closest?.('[data-red-term]');
    if (termBtn) {
      const termId = termBtn.getAttribute('data-red-term') || '';
      const role = termBtn.getAttribute('data-red-role') || '';
      if (termId && (role === 'keep' || role === 'drop')) {
        decisions[termId] = role;
        containerEl.querySelectorAll(`[data-red-term="${termId}"]`).forEach((b) => {
          const active = b.getAttribute('data-red-role') === role;
          b.classList.toggle('is-active', active);
          b.setAttribute('aria-pressed', String(active));
        });
        syncSubmitBtn();
        if (onChange) onChange({ decisions: { ...decisions }, criterionId });
      }
      return;
    }

    const critBtn = e.target?.closest?.('[data-red-crit]');
    if (critBtn) {
      criterionId = critBtn.getAttribute('data-red-crit') || '';
      containerEl.querySelectorAll('[data-red-crit]').forEach((b) =>
        b.classList.toggle('is-selected', b.getAttribute('data-red-crit') === criterionId)
      );
      syncSubmitBtn();
      if (onChange) onChange({ decisions: { ...decisions }, criterionId });
      return;
    }

    if (e.target?.closest?.('[data-red-submit]') && isReadyToSubmit() && onSubmit) {
      onSubmit({ decisions: { ...decisions }, criterionId });
    }
  };

  containerEl.addEventListener('click', handleClick);
  return () => containerEl.removeEventListener('click', handleClick);
}

// ============================================================================
// 5. Plugin E: coupling_bottleneck (多物理场耦合与瓶颈定位)
// ============================================================================

export function gradeCouplingBottleneck(q, response) {
  const trapTag = String(q?.trapTag || 'coupling-bottleneck');
  const capabilityDim = q?.capabilityDim || 'counterfactual';
  const stages = Array.isArray(q?.stages) ? q.stages : [];
  const respObj = response && typeof response === 'object' ? response : {};
  const answers =
    respObj.answers && typeof respObj.answers === 'object'
      ? respObj.answers
      : respObj;

  let rightCount = 0;
  const wrongStageIds = [];
  const wrongStageLabels = [];
  const stageResults = [];

  for (const st of stages) {
    const picked = String(answers[st.id] ?? '');
    const right = picked !== '' && picked === String(st.correctId);
    if (right) {
      rightCount += 1;
    } else {
      wrongStageIds.push(st.id);
      wrongStageLabels.push(st.label || st.id);
    }
    stageResults.push({
      id: st.id,
      label: st.label || st.id,
      picked,
      correctId: String(st.correctId ?? ''),
      right,
    });
  }

  const totalStages = stages.length;
  const isCorrect = totalStages > 0 && rightCount === totalStages;

  let score = 0;
  let srsQuality = 1;
  let diagnostic = '';

  if (isCorrect) {
    score = 1;
    srsQuality = 5;
    diagnostic = `三段多场耦合诊断全过（${rightCount}/${totalStages}）！你精准定位了第一瓶颈、直觉优化的正反馈陷阱与 Pareto 协同破局杠杆。`;
  } else if (totalStages >= 3 && rightCount === totalStages - 1) {
    score = 0.65;
    srsQuality = 3;
    diagnostic = `部分命中（${rightCount}/${totalStages}）：在「${wrongStageLabels.join('、')}」环节出现判断偏差，建议结合下方多场因果链复盘耦合方向。`;
  } else if (rightCount >= 1) {
    score = 0.25;
    srsQuality = 1;
    diagnostic = `多场耦合链定位偏差（${rightCount}/${totalStages}）：失误集中在「${wrongStageLabels.join('、')}」，请沿守恒方程与红线约束重新梳理主导因果链。`;
  } else {
    score = 0;
    srsQuality = 1;
    diagnostic = `三段诊断均未命中（0/${totalStages}）：建议先从核心耦合方程出发，识别哪个物理量率先触碰工程红线。`;
  }

  return {
    isCorrect,
    correct: isCorrect,
    score,
    grade: isCorrect ? 'gold' : 'fail',
    errorMag: Number((1 - score).toFixed(3)),
    diagnostic,
    trapTag,
    srsQuality,
    capabilityDim,
    details: {
      rightCount,
      totalStages,
      wrongStageIds,
      stageResults,
    },
  };
}

function renderCouplingBottleneck(containerEl, q, state = {}, callbacksOrOnChange = {}, mathRenderArg = null) {
  const { onChange, onSubmit, renderText, renderMathExpr } = resolveHooks(callbacksOrOnChange, mathRenderArg);
  const answered = Boolean(state.answered || state.locked);
  const stages = Array.isArray(q.stages) ? q.stages : [];

  const initResp = state.response && typeof state.response === 'object' ? state.response : {};
  const initAnswers =
    initResp.answers && typeof initResp.answers === 'object' ? initResp.answers : initResp;
  const answers = {};
  for (const st of stages) {
    if (initAnswers[st.id] !== undefined && initAnswers[st.id] !== null) {
      answers[st.id] = String(initAnswers[st.id]);
    }
  }

  const isReadyToSubmit = () => stages.length > 0 && stages.every((st) => Boolean(answers[st.id]));
  const gradeRes = answered ? gradeCouplingBottleneck(q, { answers }) : null;

  containerEl.innerHTML = `
    <div class="fp-dojo-stage af-fp-coupling-bottleneck">
      ${q.systemSummary ? `<div class="fp-fermi-scenario" style="font-size:13.5px;line-height:1.6;color:var(--af-ink);padding:10px 12px;border-radius:8px;background:var(--af-surface-2);border:1px solid var(--af-border-strong);">${renderText(q.systemSummary)}</div>` : ''}
      ${q.couplingLatex ? `<div style="padding:10px 12px;border-radius:8px;background:var(--af-surface-2);border:1px solid var(--af-border-strong);overflow-x:auto;">${renderMathExpr(q.couplingLatex, true)}</div>` : ''}
      <div class="fp-limit-slots">
        ${stages
          .map((st, sIdx) => {
            const pickedId = answers[st.id] || '';
            const opts = Array.isArray(st.options) ? st.options : [];
            return `
              <div class="fp-limit-slot">
                <div class="fp-limit-slot-label">阶段 ${sIdx + 1} · ${escapeHtml(st.label || st.id)}</div>
                <div style="font-size:13px;color:var(--af-ink);line-height:1.5;">${renderText(st.prompt)}</div>
                <div class="fp-mcq-list" role="radiogroup" aria-label="${escapeHtml(st.label || st.id)}">
                  ${opts
                    .map((opt, oIdx) => {
                      const letter = OPTION_LETTERS[oIdx] || String(oIdx + 1);
                      let cls = 'fp-mcq-opt';
                      if (answered) {
                        if (String(opt.id) === String(st.correctId)) cls += ' is-correct';
                        else if (String(opt.id) === String(pickedId)) cls += ' is-wrong';
                      } else if (String(opt.id) === String(pickedId)) {
                        cls += ' is-selected';
                      }
                      return `
                        <button type="button" class="${cls}" data-cpl-opt="${escapeHtml(opt.id)}" data-cpl-stage="${escapeHtml(st.id)}" ${answered ? 'disabled' : ''}>
                          <span class="fp-mcq-letter">${letter}</span>
                          <span class="fp-mcq-text">${renderText(opt.label)}</span>
                        </button>
                      `;
                    })
                    .join('')}
                </div>
              </div>
            `;
          })
          .join('')}
      </div>

      ${!answered && onSubmit ? `<div style="display:flex;justify-content:flex-end;"><button type="button" class="fp-poe-submit" data-cpl-submit ${isReadyToSubmit() ? '' : 'disabled'}>提交三段多场耦合诊断</button></div>` : ''}

      ${gradeRes ? `
        <div class="fp-grade-banner ${gradeRes.correct ? 'is-gold' : 'is-fail'}">${escapeHtml(gradeRes.diagnostic)}</div>
        ${Array.isArray(q.causalChain) && q.causalChain.length ? `
          <div class="fp-limit-slot" data-cpl-causal-chain>
            <div class="fp-limit-slot-label">多物理场因果耦合链</div>
            <ol style="margin:0;padding-left:18px;font-size:12.5px;line-height:1.65;color:var(--af-ink);">
              ${q.causalChain.map((step) => `<li>${renderText(step)}</li>`).join('')}
            </ol>
          </div>
        ` : ''}
      ` : ''}
    </div>
  `;

  const syncSubmitBtn = () => {
    const sub = containerEl.querySelector('[data-cpl-submit]');
    if (sub) sub.disabled = !isReadyToSubmit();
  };

  const handleClick = (e) => {
    if (answered) return;

    const optBtn = e.target?.closest?.('[data-cpl-opt]');
    if (optBtn) {
      const stageId = optBtn.getAttribute('data-cpl-stage') || '';
      const optId = optBtn.getAttribute('data-cpl-opt') || '';
      if (stageId && optId) {
        answers[stageId] = optId;
        containerEl.querySelectorAll(`[data-cpl-opt][data-cpl-stage="${stageId}"]`).forEach((b) =>
          b.classList.toggle('is-selected', b.getAttribute('data-cpl-opt') === optId)
        );
        syncSubmitBtn();
        if (onChange) onChange({ answers: { ...answers } });
      }
      return;
    }

    if (e.target?.closest?.('[data-cpl-submit]') && isReadyToSubmit() && onSubmit) {
      onSubmit({ answers: { ...answers } });
    }
  };

  containerEl.addEventListener('click', handleClick);
  return () => containerEl.removeEventListener('click', handleClick);
}

// ============================================================================
// Unified Registration Entrypoint
// ============================================================================

let registered = false;

export function registerPhysicsDojoPlugins() {
  if (registered) return;
  registered = true;

  registerQuestionKind('fermi_order', {
    label: '费米数量级估算',
    shortLabel: '费米估算',
    badge: 'FERMI',
    capabilityDim: 'scaling',
    render: renderFermiOrder,
    grade: gradeFermiOrder,
    getSummary(q, response, gradeRes) {
      const u = extractFermiExp(response);
      return `估算 10^(${Number.isFinite(u) ? fmtNum(u, 1) : '—'})（${gradeRes?.isCorrect ? '命中' : '偏差'}）`;
    },
  });

  registerQuestionKind('dim_scaling_audit', {
    label: '量纲与标度律排雷',
    shortLabel: '量纲排雷',
    badge: 'DIM',
    capabilityDim: 'scaling',
    render: renderDimScalingAudit,
    grade: gradeDimScalingAudit,
    getSummary(q, response, gradeRes) {
      return `${q.auditMode === 'exponent_fit' ? '指数配平' : '量纲排雷'}（${gradeRes?.isCorrect ? '通过' : '未通过'}）`;
    },
  });

  registerQuestionKind('limit_boundary_diag', {
    label: '极限退化与失效边界诊断',
    shortLabel: '极限边界',
    badge: 'LIMIT',
    capabilityDim: 'falsification',
    render: renderLimitBoundaryDiag,
    grade: gradeLimitBoundaryDiag,
    getSummary(q, response, gradeRes) {
      return `双段边界诊断（得分 ${Math.round((gradeRes?.score || 0) * 100)}%）`;
    },
  });

  registerQuestionKind('model_reduction', {
    label: '工程降阶与忽略项诊断',
    shortLabel: '工程降阶',
    badge: 'REDUCE',
    capabilityDim: 'scaling',
    render: renderModelReduction,
    grade: gradeModelReduction,
    getSummary(q, response, gradeRes) {
      return `工程降阶诊断（得分 ${Math.round((gradeRes?.score || 0) * 100)}%）`;
    },
  });

  registerQuestionKind('coupling_bottleneck', {
    label: '多物理场耦合与瓶颈定位',
    shortLabel: '多场瓶颈',
    badge: 'COUPLE',
    capabilityDim: 'counterfactual',
    render: renderCouplingBottleneck,
    grade: gradeCouplingBottleneck,
    getSummary(q, response, gradeRes) {
      return `多场耦合三段诊断（得分 ${Math.round((gradeRes?.score || 0) * 100)}%）`;
    },
  });
}
