// 格物天枢 · QuantaForge V3.3 — 6 大工程实战工坊元数据、五步拆解与四关闯关协议
import { WORKSHOPS_34 } from './workshop-meta-34.js';
import { WORKSHOPS_56 } from './workshop-meta-56.js';

const WORKSHOPS_12 = [
  {
    id: 'ai-chip-cooling',
    code: 'WS-01',
    title: 'AI 算力芯片 1000W 液冷散热系统',
    shortTitle: 'AI 芯片 1000W 液冷',
    subtitle: '单颗千瓦级 GPU 微通道液冷热阻网络与泵功 Pareto 优化',
    domains: ['传热学', '流体力学', '热阻网络'],
    primaryTopicId: 'thm-noneq',
    primaryPillarId: 'thermodynamics',
    tagline:
      '芯片热流密度直逼 133 W/cm²——在结温红线 85°C、泵功上限 18 W 与沸腾临界 CHF 之间，用第一性原理找出微通道液冷的真实可行设计窗口。',
    heroFormulaLatex:
      'T_j = T_{\\text{in}} + Q\\,(R_{\\text{Si}} + R_{\\text{TIM}} + R_{\\text{base}} + R_{\\text{conv}} + R_{\\text{flow}}), \\quad \\Delta P = f\\,\\frac{L}{D_h}\\frac{\\rho v^2}{2}',
    redlines: [
      { id: 'tj', label: '芯片结温', symbol: 'T_j', limitText: '≤ 85 °C' },
      { id: 'pump', label: '微通道泵功', symbol: 'P_{\\text{pump}}', limitText: '≤ 18 W' },
      { id: 'chf', label: '沸腾安全比', symbol: 'q\'\'/q\'\'_{\\text{CHF}}', limitText: '≤ 0.75' },
    ],
    formulaCapsule: [
      {
        label: '五级串联热阻网络',
        latex: 'R_{\\text{tot}} = R_{\\text{Si}} + R_{\\text{TIM}} + R_{\\text{base}} + R_{\\text{conv}} + R_{\\text{flow}}',
        note: '总温升 ΔT = Q·R_tot，任何单级高热阻都会锁死上限',
      },
      {
        label: '微通道对流努塞尔数',
        latex: '\\mathrm{Nu}_{\\text{lam}} \\approx 4.36, \\quad \\mathrm{Nu}_{\\text{turb}} = 0.023\\,\\mathrm{Re}^{0.8}\\mathrm{Pr}^{0.4}, \\quad h = \\frac{\\mathrm{Nu}\\,k_f}{D_h}',
        note: '水力直径 D_h 缩小可线性抬高对流系数 h，但代价极其陡峭',
      },
      {
        label: '达西-魏斯巴赫压降与泵功',
        latex: '\\Delta P = f\\,\\frac{L}{D_h}\\frac{\\rho v^2}{2}, \\quad f_{\\text{lam}} = \\frac{64}{\\mathrm{Re}}, \\quad P_{\\text{pump}} = \\frac{\\dot{V}\\Delta P}{\\eta_{\\text{pump}}}',
        note: '通道缩窄使流速上升且摩擦剧增，压降呈 D_h^{-3} ~ D_h^{-4} 暴涨',
      },
      {
        label: '核心无量纲判据',
        latex: '\\mathrm{Re} = \\frac{\\rho v D_h}{\\mu}, \\quad \\mathrm{Pr} = \\frac{\\mu c_p}{k_f}, \\quad \\mathrm{Bi} = \\frac{h t_{\\text{Cu}}}{k_{\\text{Cu}}}',
        note: 'Re 判别层流/湍流，Pr 衡量动量与热扩散比，Bi 检验底板一维导热近似',
      },
    ],
    fiveSteps: [
      {
        step: 1,
        title: '尺度与无量纲数',
        tag: 'SCALES & π-GROUPS',
        summary:
          '将 $Q = 1000\\,\\text{W}$ 注入 $A_{\\text{die}} = 7.5\\,\\text{cm}^2$ 芯片，热流密度达 $q\'\' = 133.3\\,\\text{W/cm}^2$（超电熨斗 20 倍）。先看三大无量纲数：雷诺数 $\\mathrm{Re} = \\rho v D_h / \\mu$ 决定流态切换（临界 $\\sim 2300$），普朗特数 $\\mathrm{Pr} = \\mu c_p / k_f$ 区分水（$\\approx 4.8$）、氟化液（$\\approx 11.8$）与液态金属（$\\approx 0.043$），毕奥数 $\\mathrm{Bi} = h t_{\\text{Cu}} / k_{\\text{Cu}} \\ll 0.1$ 保证冷板底板可做一维集总热阻处理。',
      },
      {
        step: 2,
        title: '瓶颈与竞争机制',
        tag: 'BOTTLENECK AUDIT',
        summary:
          '散热不是单点比拼，而是 5 级串联热阻链的木桶效应：$R_{\\text{Si}} + R_{\\text{TIM}} + R_{\\text{base}} + R_{\\text{conv}} + R_{\\text{flow}}$。当使用普通硅脂（$k_{\\text{TIM}} \\approx 6\\,\\text{W/(m}\\cdot\\text{K)}$、厚 $140\\,\\mu\\text{m}$）时，仅界面层就会吃掉 $35^\\circ\\text{C}$ 温升——此时把泵开到极致或把冷板做再精细，结温照样超标！必须先消灭界面第一瓶颈，再优化微通道对流。',
      },
      {
        step: 3,
        title: '数量级反演',
        tag: 'ORDER-OF-MAGNITUDE',
        summary:
          '红线允许总温升 $\\Delta T_{\\max} = 85 - 30 = 55\\,\\text{K}$，因此系统总热阻必须压低至 $R_{\\text{tot}} \\le 55 / 1000 = 0.055\\,\\text{K/W}$。扣除硅片与铜底板固有热阻（合计 $\\approx 0.013\\,\\text{K/W}$）和冷却液温升（$\\approx 0.005\\,\\text{K/W}$），留给「TIM + 对流」的总预算仅剩 $\\approx 0.037\\,\\text{K/W}$！这一行除法瞬间判了传统导热硅脂死刑。',
      },
      {
        step: 4,
        title: 'Pareto 权衡窗口',
        tag: 'PARETO WINDOW',
        summary:
          '缩小微通道水力直径 $D_h$ 可提升 $h \\propto 1/D_h$ 并压低结温 $T_j$，但达西压降按 $\\Delta P \\propto D_h^{-3}\\sim D_h^{-4}$ 爆炸式攀升。右下方双轴 Pareto 曲线清晰呈现夹逼窗口：只有当 TIM 升级为金属焊料（$k_{\\text{TIM}} \\ge 40\\,\\text{W/(m}\\cdot\\text{K)}$）且 $D_h$ 落在约 $170\\text{–}310\\,\\mu\\text{m}$ 区间时，$T_j \\le 85^\\circ\\text{C}$ 与 $P_{\\text{pump}} \\le 18\\,\\text{W}$ 才存在交集绿区。',
      },
      {
        step: 5,
        title: '物理失效边界',
        tag: 'FAILURE BOUNDARIES',
        summary:
          '三大不可逾越的物理失效墙：① 过热热失控（$T_j > 85^\\circ\\text{C}$ 触发漏电指数增长与降频）；② 沸腾临界热流密度 CHF（氟化液 FC-72 的 $q\'\'_{\\text{CHF}} \\approx 140\\,\\text{W/cm}^2$，在千瓦级热流下极易形成蒸汽膜隔热层导致瞬间烧毁）；③ 微通道堵滞与泵功失控（$D_h \\to 100\\,\\mu\\text{m}$ 时压降直奔数百 kPa，超出常规液冷泵扬程）。',
      },
    ],
    challenges: [
      {
        stage: 1,
        dim: 'scaling',
        domain: 'dojo_fp',
        subtype: 'dim_scaling_audit',
        title: '关 1 · 无量纲数与流态标度判别',
        badge: '标度与量纲',
        type: 'mcq',
        prompt:
          '保持总体积流量 $\\dot{V}$ 不变、通道高宽比不变，把微通道水力直径 $D_h$ 缩小为原来的 $1/2$（仍处于层流区 $\\mathrm{Re} < 2300$）。以下关于对流系数 $h$ 与微通道摩擦压降 $\\Delta P$ 的标度判断哪项正确？',
        options: [
          {
            id: 'a',
            label: '$h$ 变为原来的 $2$ 倍，且 $\\Delta P$ 仅变为原来的 $2$ 倍，因此通道越细越划算',
          },
          {
            id: 'b',
            label: '$h$ 变为原来的 $2$ 倍，但 $\\Delta P$ 激增为原来的 $8\\sim 16$ 倍（$D_h^{-3}\\sim D_h^{-4}$ 惩罚），泵功会迅速撞墙',
          },
          {
            id: 'c',
            label: '$h$ 与 $D_h$ 无关，因为层流努塞尔数 $\\mathrm{Nu} \\approx 4.36$ 是常数',
          },
          {
            id: 'd',
            label: '$D_h$ 减半会使雷诺数 $\\mathrm{Re}$ 暴涨 4 倍，必然立刻转入湍流',
          },
        ],
        correctId: 'b',
        explanation:
          '在层流区 $\\mathrm{Nu} \\approx 4.36$ 为常数，故 $h = \\mathrm{Nu}\\,k_f/D_h \\propto D_h^{-1}$ 翻倍；但通流截面积收缩导致流速上升，叠加摩擦项 $L/D_h$ 与 $1/\\mathrm{Re}$，压降按 $D_h^{-3}$（定高宽比并联阵列）至 $D_h^{-4}$（定通道数圆管泊肃叶律）暴涨，直接引爆泵功！',
      },
      {
        stage: 2,
        dim: 'falsification',
        domain: 'dojo_fp',
        subtype: 'limit_boundary_diag',
        title: '关 2 · 默认工况第一瓶颈诊断',
        badge: '瓶颈排雷',
        type: 'mcq',
        prompt:
          '观察上方默认 1000 W 工况（导热硅脂 $k_{\\text{TIM}}=6\\,\\text{W/(m}\\cdot\\text{K)}$、厚 $140\\,\\mu\\text{m}$，$D_h=280\\,\\mu\\text{m}$，去离子水 $2.0\\,\\text{L/min}$）。导致芯片结温突破 $110^\\circ\\text{C}$ 的**第一温升瓶颈**是哪一级热阻？（提示：可试着切换反事实开关 `ignore_tim` 印证）',
        options: [
          { id: 'si', label: '硅片自身导热热阻 $R_{\\text{Si}}$' },
          { id: 'tim', label: 'TIM 导热界面材料热阻 $R_{\\text{TIM}}$（占比最高，单级吃掉约 35 °C）' },
          { id: 'base', label: '铜冷板底板导热热阻 $R_{\\text{base}}$' },
          { id: 'flow', label: '冷却液显热温升热阻 $R_{\\text{flow}} = 1/(\\dot{m}c_p)$' },
        ],
        correctId: 'tim',
        explanation:
          '在默认工况下，$R_{\\text{TIM}} \\approx 0.035\\,\\text{K/W}$ 在千瓦功耗下独占约 $35^\\circ\\text{C}$ 温升（占总热阻近 42%）。若开启反事实开关忽略 TIM，结温会虚低至 $79^\\circ\\text{C}$ 造成「达标假象」，这正是工程中忽视界面热阻的致命误判。',
      },
      {
        stage: 3,
        dim: 'prediction',
        domain: 'poe_sim',
        subtype: 'poe_predict',
        title: '关 3 · 数量级预算反演押注',
        badge: 'POE 数量级反演',
        type: 'slider',
        prompt:
          '对于 $Q = 1000\\,\\text{W}$、进液温度 $T_{\\text{in}} = 30^\\circ\\text{C}$、结温红线 $T_j \\le 85^\\circ\\text{C}$ 的系统，全链路允许的**最大总热阻 $R_{\\text{tot},\\max}$** 约为多少（单位：$\\text{mK/W}$，即 $10^{-3}\\,\\text{K/W}$）？',
        symbol: 'R_{\\text{tot},\\max}',
        unit: 'mK/W',
        min: 10,
        max: 140,
        step: 1,
        defaultVal: 80,
        target: 55,
        tolerance: 8,
        explanation:
          '由一维热欧姆定律 $R_{\\text{tot},\\max} = (T_{j,\\max} - T_{\\text{in}})/Q = (85 - 30)/1000 = 0.055\\,\\text{K/W} = 55\\,\\text{mK/W}$。先做量级反演再选型，就能立刻明白必须将 TIM 热阻压缩至 $5\\,\\text{mK/W}$ 量级。',
      },
      {
        stage: 4,
        dim: 'counterfactual',
        domain: 'counterfactual',
        subtype: 'axiom_toggle',
        title: '关 4 · 实机调参通关验收（多红线 Pareto 达标）',
        badge: '实机工况验收',
        type: 'live_tune',
        prompt:
          '请在上方真实物理仿真器中，保持芯片热功耗 $Q \\ge 1000\\,\\text{W}$ 且**关闭所有反事实开关**，通过调整 TIM 材料/厚度、微通道水力直径 $D_h$、冷却液类型与流量，使 **结温 $T_j \\le 85^\\circ\\text{C}$、泵功 $P_{\\text{pump}} \\le 18\\,\\text{W}$、沸腾比 $q\'\'/q\'\'_{\\text{CHF}} \\le 0.75$** 同时进入绿区，然后点击「提交工况验收」！',
        hint: '建议路径：升级 TIM 至铟焊料/液态金属（k_TIM ≥ 45 W/m·K，厚 ≤ 70 μm），水冷微通道 D_h 调至 190–280 μm，流量调至 2.6–4.0 L/min。',
        explanation:
          '恭喜通关！你通过协同消除 TIM 界面瓶颈、匹配微通道水力直径与流量，把千瓦级 AI 芯片精确送入了传热-流阻 Pareto 绿区设计窗口。',
      },
    ],
    anchoredTopics: [
      { id: 'thm-noneq', code: 'THM-04', title: '非平衡输运与热传导', role: '傅里叶导热与微尺度热输运根基' },
      { id: 'thm-laws', code: 'THM-01', title: '热力学定律与熵增', role: '能量守恒与温升下界约束' },
      { id: 'ast-fluid', code: 'AST-01', title: '纳维-斯托克斯与雷诺湍流', role: '微通道层流/湍流与达西摩擦压降' },
      { id: 'cnd-phonon', code: 'CND-02', title: '晶格动力学与声子输运', role: '硅片与界面的声子热阻微观起源' },
    ],
    firstPrinciples: {
      axioms: [
        '能量守恒与傅里叶热传导定律 q\'\' = -k ∇T',
        '不可压缩牛顿流体纳维-斯托克斯方程与无滑移边界条件',
        '串联热阻网络与牛顿冷却定律 q\'\' = h ΔT',
      ],
      invariants: [
        '稳态总热流 Q 沿五级串联路径守恒：Q = ΔT_i / R_i',
        '雷诺数 Re = ρ v D_h / μ 与普朗特数 Pr = μ c_p / k_f 标度相似律',
      ],
      limits: [
        'D_h → 0 时对流热阻下降，但 ΔP ∝ D_h^{-3}~D_h^{-4} 引发泵功发散',
        'q\'\' → q\'\'_{CHF} 时核态沸腾失稳转入膜态沸腾，传热系数断崖下跌',
      ],
      counterexamples: [
        '忽略 TIM 接触与体热阻会使千瓦芯片结温低估 25–35°C，导致实际投产烧毁',
        '忽略微通道压降泵功惩罚会诱导出不可制造的 100 μm 极细通道假最优解',
      ],
      domainSummary: 'AI 算力芯片千瓦级微通道液冷多物理场（传热学 × 流体力学 × 热阻网络）设计优化',
    },
  },

  {
    id: 'pcb-112g-em-thermal',
    code: 'WS-02',
    title: '112G 高速 PCB 传输线电磁-热耦合',
    shortTitle: '112G PCB 电磁-热耦合',
    subtitle: '28 GHz Nyquist 频段趋肤损耗、介质损耗、阻抗反射与电-热正反馈',
    domains: ['工程电磁学', '传热学', '材料损耗'],
    primaryTopicId: 'em-maxwell',
    primaryPillarId: 'electromagnetism',
    tagline:
      '112G PAM4 互连让铜线变成高频波导：趋肤深度缩至 0.39 μm、介质损耗按频率线性攀升，高频生热更通过铜电阻率形成电-热正反馈，一步踏错三眼全闭。',
    heroFormulaLatex:
      '\\delta(f,T) = \\sqrt{\\frac{2}{\\omega\\mu_0\\sigma(T)}}, \\quad \\alpha_{\\text{tot}}(f) = \\alpha_c\\sqrt{f} + \\alpha_d f, \\quad \\Gamma = \\frac{Z_L - Z_0}{Z_L + Z_0}',
    redlines: [
      { id: 's21', label: '28 GHz 插损', symbol: '|S_{21}|', limitText: '≤ 18 dB' },
      { id: 's11', label: '回波损耗', symbol: 'S_{11}', limitText: '≤ -14 dB' },
      { id: 'eye', label: 'PAM4 眼高', symbol: '\\text{Eye}_H', limitText: '≥ 35 %' },
      { id: 'dt', label: '铜箔温升', symbol: '\\Delta T', limitText: '≤ 35 °C' },
    ],
    formulaCapsule: [
      {
        label: '趋肤深度与温度退化',
        latex: '\\delta(f,T) = \\sqrt{\\frac{2}{\\omega\\mu_0\\sigma(T)}}, \\quad \\sigma(T) = \\frac{\\sigma_0}{1 + \\alpha_{\\text{Cu}}(T - 25^\\circ\\text{C})}',
        note: '28 GHz 铜趋肤深度仅 0.39 μm；升温拉高铜阻并扩大损耗',
      },
      {
        label: 'Hammerstad 铜箔粗糙度修正',
        latex: 'K_{\\text{SR}} = 1 + \\frac{2}{\\pi}\\arctan\\!\\left(1.4\\left(\\frac{R_q}{\\delta}\\right)^2\\right)',
        note: '当粗糙度 R_q > δ 时电流沿锯齿攀爬，导体损耗近乎翻倍',
      },
      {
        label: '导体损耗 vs 介质损耗竞争',
        latex: '\\alpha_c(f) \\propto \\frac{K_{\\text{SR}}}{W Z_0}\\sqrt{\\frac{\\pi f \\mu_0}{\\sigma(T)}}, \\quad \\alpha_d(f) = \\frac{\\pi\\sqrt{\\varepsilon_{\\text{eff}}}\\,f\\,\\tan\\delta}{c}',
        note: '低频趋肤主导（∝√f），高频介质主导（∝f），两者在 f_cross 处交汇',
      },
      {
        label: '阻抗失配反射与电-热耦合',
        latex: '\\Gamma = \\frac{Z_L - Z_0}{Z_L + Z_0}, \\quad S_{11} = 20\\log_{10}|\\Gamma|, \\quad \\Delta T = \\frac{P_{\\text{loss}}(T)}{h_{\\text{board}} A_{\\text{eff}}}',
        note: '失配引发码间串扰 ISI；损耗生热→铜阻升高→损耗再增形成闭环迭代',
      },
    ],
    fiveSteps: [
      {
        step: 1,
        title: '尺度与无量纲数',
        tag: 'SCALES & SKIN DEPTH',
        summary:
          '112G PAM4 采用四电平编码（2 bit/symbol），波特率 $56\\,\\text{GBaud}$，Nyquist 基频 $f_{\\text{Nyq}} = 28\\,\\text{GHz}$。在 $28\\,\\text{GHz}$ 下，电磁波波长在板材内仅 $\\lambda_g \\approx 5.8\\,\\text{mm}$（$20\\,\\text{cm}$ 走线长达 $34$ 个波长，必须用分布参数传输线理论），而铜趋肤深度缩至 $\\delta \\approx 0.395\\,\\mu\\text{m}$——比铜箔厚度 $18\\,\\mu\\text{m}$ 薄了 45 倍，无量纲粗糙度比 $R_q / \\delta$ 成为生死参数。',
      },
      {
        step: 2,
        title: '瓶颈与竞争机制',
        tag: 'COMPETING LOSSES',
        summary:
          '插入损耗由两条不同频率幂律的通道竞争：导体趋肤损耗 $\\alpha_c \\propto \\sqrt{f}$ 与基材介质极化损耗 $\\alpha_d \\propto f\\tan\\delta$。在常规 FR-4（$\\tan\\delta = 0.020$）上，交叉拐点 $f_{\\text{cross}}$ 早在 $\\sim 3\\text{–}5\\,\\text{GHz}$ 即被跨越，$28\\,\\text{GHz}$ 处介质损耗占绝对压倒性瓶颈；换用超低损基材 Megtron-6 / PTFE 后，介质损耗骤降，导体粗糙度 $K_{\\text{SR}}$ 反而跃升为主角。',
      },
      {
        step: 3,
        title: '数量级反演',
        tag: 'LINK BUDGET INVERSION',
        summary:
          '端到端插损红线 $|S_{21}(28\\,\\text{GHz})| \\le 18\\,\\text{dB}$。若走线长 $L = 22\\,\\text{cm}$，每厘米允许总损耗不能超过 $0.82\\,\\text{dB/cm}$。而 FR-4 在 $28\\,\\text{GHz}$ 仅介质损耗就高达 $\\approx 1.0\\,\\text{dB/cm}$（叠加导体后超 $1.4\\,\\text{dB/cm}$），直接判了 FR-4 死刑；同时 PAM4 较 NRZ 固有 $-9.54\\,\\text{dB}$ 眼高惩罚，要求回波损耗 $S_{11} \\le -14\\,\\text{dB}$ 以压制多次反射 ISI。',
      },
      {
        step: 4,
        title: 'Pareto 权衡窗口',
        tag: 'EM-THERMAL CO-DESIGN',
        summary:
          '高频链路需要电磁与散热协同设计：缩短走线 $L$、选用低 $\\tan\\delta$ 基材（Megtron-6/PTFE）与低粗糙度 HVLP 铜箔（$R_q \\le 0.5\\,\\mu\\text{m}$）可同时砍掉插损与生热功率；将终端阻抗 $Z_L$ 精确匹配至 $50\\,\\Omega$ 消除反射；同时保证板面风冷对流 $h_{\\text{board}} \\ge 20\\,\\text{W/(m}^2\\cdot\\text{K)}$，把电-热正反馈锁死在低稳态温升区间。',
      },
      {
        step: 5,
        title: '物理失效边界',
        tag: 'FAILURE BOUNDARIES',
        summary:
          '四大失效边界：① PAM4 三眼彻底闭合（$|S_{21}| > 18\\,\\text{dB}$ 或高反射 ISI 使眼高 $< 35\\%$，误码率 BER 失控）；② 粗糙度墙（$R_q / \\delta \\gg 1$ 时 Hammerstad 因子逼近 $2\\times$ 饱和上限）；③ 阻抗失配驻波（$|\\Gamma| > 0.2$ 对应 $S_{11} > -14\\,\\text{dB}$）；④ 高密度多通道电-热正反馈（风冷不足时 $\\Delta T$ 超过 $35^\\circ\\text{C}$ 甚至迈向高温铜阻恶性抬升）。',
      },
    ],
    challenges: [
      {
        stage: 1,
        dim: 'scaling',
        domain: 'dojo_fp',
        subtype: 'dim_scaling_audit',
        title: '关 1 · 高频损耗幂律与交叉拐点判别',
        badge: '频域标度律',
        type: 'mcq',
        prompt:
          '在 112G 高速 PCB 传输线中，导体趋肤损耗 $\\alpha_c(f)$ 与介质损耗 $\\alpha_d(f)$ 随频率 $f$ 的标度律不同。当频率持续升高超过交叉拐点 $f_{\\text{cross}}$ 后，为什么介质损耗最终必然反超导体损耗？',
        options: [
          { id: 'a', label: '因为 $\\alpha_c \\propto \\sqrt{f}$ 而 $\\alpha_d \\propto f$，一次幂增长必然在高频超越平方根增长' },
          { id: 'b', label: '因为高频下铜会变成超导体，导体损耗归零' },
          { id: 'c', label: '因为 $\\alpha_c \\propto f^2$ 而 $\\alpha_d \\propto f^3$，三次方超越二次方' },
          { id: 'd', label: '因为介质损耗与 $\\tan\\delta$ 无关，只取决于阻抗 $Z_0$' },
        ],
        correctId: 'a',
        explanation:
          '趋肤深度 $\\delta \\propto f^{-1/2}$ 导致表面电阻 $R_s \\propto \\sqrt{f}$，故导体损耗 $\\alpha_c \\propto \\sqrt{f}$；而介质极化弛豫每周期消耗固定比例能量，单位长度周期数正比于 $f$，故 $\\alpha_d \\propto f\\tan\\delta$。因此超过 $f_{\\text{cross}}$ 后介质损耗必然成为主导瓶颈！',
      },
      {
        stage: 2,
        dim: 'falsification',
        domain: 'dojo_fp',
        subtype: 'limit_boundary_diag',
        title: '关 2 · FR-4 默认工况第一瓶颈诊断',
        badge: '失效主因排雷',
        type: 'mcq',
        prompt:
          '观察上方默认 FR-4 工况（$L=22\\,\\text{cm}$，$\\tan\\delta=0.020$，$R_q=1.2\\,\\mu\\text{m}$，$Z_L=71\\,\\Omega$），$28\\,\\text{GHz}$ 总插损突破 $30\\,\\text{dB}$ 且 PAM4 眼图完全闭合。此时在 $28\\,\\text{GHz}$ 处占比最高的损耗机制是？',
        options: [
          { id: 'cond', label: '仅由直流截面电阻导致的欧姆损耗' },
          { id: 'diel', label: 'FR-4 基材高 $\\tan\\delta$ 导致的介质损耗（独占约 70% 以上总插损）' },
          { id: 'refl', label: '阻抗失配反射本身吃掉了 25 dB 以上的能量' },
          { id: 'rad', label: '电磁波向自由空间的远场辐射损耗' },
        ],
        correctId: 'diel',
        explanation:
          'FR-4 的 $\\tan\\delta = 0.020$ 在 $28\\,\\text{GHz}$ 处产生高达 $\\approx 1.0\\,\\text{dB/cm}$ 的介质衰减，$22\\,\\text{cm}$ 仅介质一项就超 $22\\,\\text{dB}$！同时可试切反事实开关 `ignore_skin_effect`，体会若忽略趋肤效应会如何把高频导体损耗低估数十倍。',
      },
      {
        stage: 3,
        dim: 'prediction',
        domain: 'poe_sim',
        subtype: 'poe_predict',
        title: '关 3 · 28 GHz 铜趋肤深度数量级押注',
        badge: 'POE 尺度反演',
        type: 'slider',
        prompt:
          '在室温 $25^\\circ\\text{C}$ 铜导体（$\\sigma_0 = 5.8\\times 10^7\\,\\text{S/m}$）中，112G PAM4 Nyquist 基频 $f = 28\\,\\text{GHz}$ 对应的**趋肤深度 $\\delta$** 约为多少微米（$\\mu\\text{m}$）？',
        symbol: '\\delta(28\\,\\text{GHz})',
        unit: 'μm',
        min: 0.1,
        max: 3.0,
        step: 0.05,
        defaultVal: 1.5,
        target: 0.4,
        tolerance: 0.12,
        explanation:
          '由 $\\delta = \\sqrt{2/(\\omega\\mu_0\\sigma_0)} \\approx 0.395\\,\\mu\\text{m}$。正因为趋肤深度比 $18\\,\\mu\\text{m}$ 铜箔薄了 45 倍，且与铜箔表面粗糙度 $R_q$ 同量级，HVLP 超平铜箔工艺才成为 112G 高速背板的硬性门槛。',
      },
      {
        stage: 4,
        dim: 'counterfactual',
        domain: 'counterfactual',
        subtype: 'axiom_toggle',
        title: '关 4 · 实机电磁-热协同调参验收',
        badge: '实机工况验收',
        type: 'live_tune',
        prompt:
          '请在上方真实电磁-热耦合仿真器中，保持走线长度 $L \\ge 15\\,\\text{cm}$ 且**关闭所有反事实开关**，协同调整基材 $\\tan\\delta$、终端阻抗 $Z_L$、铜箔粗糙度 $R_q$ 与板面风冷 $h_{\\text{board}}$，同时达标 **$|S_{21}| \\le 18\\,\\text{dB}$、$S_{11} \\le -14\\,\\text{dB}$、PAM4 眼高 $\\ge 35\\%$、铜箔温升 $\\Delta T \\le 35^\\circ\\text{C}$**，然后点击「提交工况验收」！',
        hint: '建议路径：切换基材至 Megtron-6 或 PTFE，将终端阻抗 Z_L 匹配至 48–52 Ω，选用 HVLP 低粗糙度铜箔（R_q ≤ 0.5 μm），并将机箱风冷 h_board 调至 ≥ 22 W/(m²·K)。',
        explanation:
          '恭喜通关！你成功实现了 112G PAM4 高速互连的电磁-热多物理场协同达标：宽频插损可控、反射抑制、PAM4 三眼清晰张开，且电-热正反馈稳定收敛在安全温升内。',
      },
    ],
    anchoredTopics: [
      { id: 'em-maxwell', code: 'EM-02', title: '麦克斯韦方程组与电磁波', role: '趋肤效应与有损介质波传播根源' },
      { id: 'em-fields', code: 'EM-01', title: '静电场与介质极化', role: '复介电常数与介质损耗角正切 tanδ' },
      { id: 'thm-noneq', code: 'THM-04', title: '非平衡输运与焦耳耗散', role: '电-热耦合焦耳生热与对流散热平衡' },
      { id: 'cnd-band', code: 'CND-01', title: '电子能带与金属电导率', role: '声子散射导致的铜电阻率正温度系数 α_Cu' },
    ],
    firstPrinciples: {
      axioms: [
        '麦克斯韦方程组与有损导体/介质中的复波数色散关系',
        '分布参数传输线电报方程与特征阻抗匹配条件',
        '焦耳耗散生热与牛顿对流散热的电-热非线性耦合平衡',
      ],
      invariants: [
        '导体损耗 α_c ∝ √f 与介质损耗 α_d ∝ f tanδ 的频域竞争标度律',
        '反射系数 Γ = (Z_L - Z_0)/(Z_L + Z_0) 与能量守恒 1 - |Γ|²',
      ],
      limits: [
        'f >> f_cross 时介质损耗完全压倒导体损耗',
        'R_q >> δ 时 Hammerstad 粗糙度修正逼近 2× 上限',
        'h_board 过低时电-热正反馈导致铜阻上升与 PAM4 眼图塌缩',
      ],
      counterexamples: [
        '关闭趋肤效应按直流截面算会把 28 GHz 导体损耗低估数十倍',
        '切断电-热正反馈锁定 25°C 铜阻会掩盖高密互连板在高温下的眼图闭合',
      ],
      domainSummary: '112G PAM4 高速 PCB 传输线电磁-热非线性耦合（工程电磁学 × 传热学 × 材料损耗）',
    },
  },
];

export const WORKSHOPS = [...WORKSHOPS_12, ...WORKSHOPS_34, ...WORKSHOPS_56];

export const WORKSHOP_MAP = new Map(WORKSHOPS.map((w) => [w.id, w]));

export function getWorkshopMeta(id) {
  return WORKSHOP_MAP.get(id) || WORKSHOPS[0];
}
