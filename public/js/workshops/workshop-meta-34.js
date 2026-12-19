// 格物天枢 · QuantaForge V3.3 — 工程实战工坊 WS-03 & WS-04 元数据、五步拆解、四关闯关与 Stage-4 验收协议

export const WORKSHOPS_34 = [
  {
    id: 'ev-motor-em-thermal',
    code: 'WS-03',
    title: '新能源车 800V 永磁同步电机电磁-热-退磁耦合',
    shortTitle: '800V 永磁电机耦合',
    subtitle: '高速弱磁电压椭圆、Steinmetz f² 涡流铁损、双节点电-热稳态与钕铁硼不可逆退磁',
    domains: ['工程电磁学', '传热学', '磁性材料'],
    primaryTopicId: 'em-maxwell',
    primaryPillarId: 'electromagnetism',
    tagline:
      '800V 平台把电驱转速推向 14000–18000 rpm，电频率直逼千赫兹——不弱磁撞电压墙、硅钢片过厚引爆 f² 涡流铁损、强弱磁叠加高温直接触发钕铁硼不可逆退磁。',
    heroFormulaLatex:
      'T = \\frac{3}{2}p\\big[\\psi_f I_q + (L_d - L_q)I_d I_q\\big], \\quad P_{\\text{Fe}} = k_h f_e B_m^{1.6} + k_e\\!\\left(\\frac{t_{\\text{lam}}}{0.35}\\right)^{\\!2} f_e^2 B_m^2',
    redlines: [
      { id: 'volt', label: '相电压调制比', symbol: 'V_{\\text{ph}}/V_{\\max}', limitText: '≤ 1.00' },
      { id: 'tw', label: '绕组温度', symbol: 'T_w', limitText: '≤ 165 °C' },
      { id: 'demag', label: '退磁风险比', symbol: 'D_{\\text{demag}}', limitText: '≤ 0.75 (T_mag≤150°C)' },
      { id: 'eff', label: '系统效率', symbol: '\\eta', limitText: '≥ 92 %' },
    ],
    formulaCapsule: [
      {
        label: 'DQ 轴电磁转矩与磁阻转矩',
        latex: 'T = \\frac{3}{2}p\\big[\\psi_f(T_{\\text{mag}}) I_q + (L_d - L_q)I_d I_q\\big]',
        note: '内置式 IPMSM 具有 L_q > L_d 凸极性，注入负 I_d 弱磁同时还能白赚正向磁阻转矩',
      },
      {
        label: '800V 电压极限椭圆约束',
        latex: 'V_{\\text{ph}} = \\omega_e\\sqrt{(\\psi_f + L_d I_d)^2 + (L_q I_q)^2} \\le \\frac{V_{\\text{dc}}}{\\sqrt{3}}\\cdot 0.95',
        note: '转速 ω_e 升高使电压椭圆按 1/ω_e 急剧收缩，必须施加负 I_d 把磁链矢量拉回椭圆内',
      },
      {
        label: '电-热耦合铜损与 Steinmetz 铁损',
        latex: 'P_{\\text{Cu}} = 3 I_{\\text{rms}}^2 R_s(T_w), \\quad P_{\\text{eddy}} \\propto t_{\\text{lam}}^2 f_e^2 B_m^2',
        note: '绕组升温抬高铜阻形成正反馈；高频下涡流损按片厚平方与频率平方剧烈膨胀',
      },
      {
        label: '钕铁硼高温矫顽力退化与退磁比',
        latex: 'H_{cj}(T_{\\text{mag}}) = H_{cj,25}\\big[1 + \\beta_H(T_{\\text{mag}} - 25^\\circ\\text{C})\\big], \\quad D_{\\text{demag}} = \\frac{H_{\\text{self}} + k_{\\text{arm}}|I_d|}{H_{cj}(T_{\\text{mag}})}',
        note: '高温削弱矫顽力 H_cj，而弱磁电流 |I_d| 施加反向去磁场，双夹击下磁体永久失磁',
      },
    ],
    fiveSteps: [
      {
        step: 1,
        title: '尺度与无量纲数',
        tag: 'FREQUENCY & FLUX SCALES',
        summary:
          '8 极（极对数 $p=4$）800V 车用电机在 $14000\\,\\text{rpm}$ 时，电频率高达 $f_e = p\\,n/60 = 933\\,\\text{Hz}$（$18000\\,\\text{rpm}$ 达 $1200\\,\\text{Hz}$），是传统工频 $50\\,\\text{Hz}$ 的 $20\\text{–}24$ 倍！母线 SVPWM 线性相电压峰值上限 $V_{\\max} = 800/\\sqrt{3}\\times 0.95 \\approx 439\\,\\text{V}$。无量纲电压调制比 $V_{\\text{ph}}/V_{\\max}$ 与退磁应力比 $D_{\\text{demag}} = H_{\\text{demag}}/H_{cj}(T_{\\text{mag}})$ 共同决定高速可行域。',
      },
      {
        step: 2,
        title: '瓶颈与竞争机制',
        tag: 'LOSS & DEMAG COMPETITION',
        summary:
          '高速电驱深陷三重矛盾：① 反电势 $\\omega_e\\psi_f$ 随转速线性暴涨，不注入负 $I_d$ 弱磁就会直接撞穿 800V 电压极限椭圆；② $0.50\\,\\text{mm}$ 传统硅钢片在千赫兹电频下引发 $P_{\\text{eddy}} \\propto t_{\\text{lam}}^2 f_e^2 B_m^2$ 涡流爆炸（超 13 kW），把绕组与转子烤至 $240^\\circ\\text{C}$ 以上；③ 强弱磁 $|I_d|$ 一方面压低了气隙磁密 $B_m$ 和电压，另一方面却同时推高铜损与反向去磁场。',
      },
      {
        step: 3,
        title: '数量级反演',
        tag: 'ORDER-OF-MAGNITUDE',
        summary:
          '欲在 $14000\\,\\text{rpm}$（$\\omega_m = 1466\\,\\text{rad/s}$）输出 $P_{\\text{out}} \\ge 120\\,\\text{kW}$，需轴转矩 $T \\ge 82\\,\\text{N}\\cdot\\text{m}$；若要求系统效率 $\\eta \\ge 92\\%$，总损耗必须压低至 $P_{\\text{loss}} \\le 10\\,\\text{kW}$ 以内。把硅钢片从 $0.50\\,\\text{mm}$ 换为 $0.20\\,\\text{mm}$ 超薄无取向硅钢，仅凭 $(0.20/0.50)^2 = 0.16$ 的平方律就能瞬间砍掉 **84%** 涡流铁损！',
      },
      {
        step: 4,
        title: 'Pareto 权衡窗口',
        tag: 'MULTI-FIELD CO-DESIGN',
        summary:
          '800V 高速高功达标需要电磁-材料-热管理四维协同：注入适度负 $I_d$（约 $-180$ 至 $-240\\,\\text{A}$）配合 $I_q \\approx 130\\text{–}165\\,\\text{A}$ 落在电压椭圆内并善用磁阻转矩；采用 $0.20\\text{–}0.27\\,\\text{mm}$ 超薄硅钢片封死 $f^2$ 涡流；升级至高矫顽力耐高温永磁体 N42UH；强化水套/油冷换热（$h_{\\text{jacket}} \\ge 3200\\,\\text{W/(m}^2\\cdot\\text{K)}$）打破铜阻与磁体退磁的热正反馈。',
      },
      {
        step: 5,
        title: '物理失效边界',
        tag: 'FAILURE BOUNDARIES',
        summary:
          '四大工程红线墙：① 逆变器失步墙（$V_{\\text{ph}}/V_{\\max} > 1.00$ 时电流环饱和、弱磁失控）；② H 级绝缘烧毁墙（$T_w > 165^\\circ\\text{C}$ 绝缘漆老化击穿）；③ 永磁体不可逆退磁悬崖（$D_{\\text{demag}} > 0.75$ 或 $T_{\\text{mag}} > 150^\\circ\\text{C}$ 时磁畴不可逆翻转，电机永久掉扭矩）；④ 能效失血墙（$\\eta < 92\\%$ 导致续航崩塌且冷却系统过载）。',
      },
    ],
    challenges: [
      {
        stage: 1,
        dim: 'scaling',
        domain: 'dojo_fp',
        subtype: 'dim_scaling_audit',
        title: '关 1 · 高速硅钢涡流损耗标度律判别',
        badge: '标度与量纲',
        type: 'mcq',
        prompt:
          '根据 Steinmetz 铁损公式 $P_{\\text{eddy}} = k_e (t_{\\text{lam}}/0.35)^2 f_e^2 B_m^2$，若把电机转速翻倍（电频率 $f_e \\to 2 f_e$，保持磁密 $B_m$ 不变），同时将硅钢片厚度从 $0.50\\,\\text{mm}$ 减薄至 $0.25\\,\\text{mm}$（$t_{\\text{lam}} \\to t_{\\text{lam}}/2$），涡流铁损 $P_{\\text{eddy}}$ 将如何变化？',
        options: [
          { id: 'a', label: '翻倍（变为原来的 2 倍），因为频率上升占主导' },
          { id: 'b', label: '保持不变（$2^2 \\times (1/2)^2 = 1$），硅钢片减半刚好抵消转速翻倍的 $f^2$ 涡流惩罚' },
          { id: 'c', label: '降为原来的 $1/4$，因为涡流损只取决于片厚平方' },
          { id: 'd', label: '增为原来的 4 倍，因为硅钢片厚度只影响磁滞损耗' },
        ],
        correctId: 'b',
        explanation:
          '由麦克斯韦法拉第电磁感应定律，硅钢片内感应涡流电动势 $\\propto f_e B_m t_{\\text{lam}}$，单体积焦耳耗散 $P_{\\text{eddy}} \\propto t_{\\text{lam}}^2 f_e^2 B_m^2$。因此 $f_e$ 翻倍（$\\times 4$）与 $t_{\\text{lam}}$ 减半（$\\times 1/4$）精确抵消！这正是 20000 rpm 超高速电驱不惜重金采用 0.20 mm 超薄硅钢片的第一性原理根源。',
      },
      {
        stage: 2,
        dim: 'falsification',
        domain: 'dojo_fp',
        subtype: 'limit_boundary_diag',
        title: '关 2 · 高温弱磁不可逆退磁诊断',
        badge: '耦合失效排雷',
        type: 'mcq',
        prompt:
          '切换至预设「强弱磁高温退磁」（15500 rpm，$I_d = -310\\,\\text{A}$，N42H 磁体），此时电压调制比仅 $0.77$、效率达 $93.8\\%$，却爆发了高达 $128\\%$ 的退磁告警。开启反事实开关 `ignore_mag_thermal_demag` 后退磁比竟骤降至 $52\\%$。导致真实工况发生不可逆退磁的物理主因是？',
        options: [
          { id: 'a', label: '转速太高产生的离心力把磁铁甩碎了' },
          { id: 'b', label: '大负值弱磁电流 $|I_d|$ 施加了强去磁场，同时转子高温（~130°C）使 N42H 内禀矫顽力 $H_{cj}(T)$ 暴跌近六成，双重夹击跨越膝点' },
          { id: 'c', label: '直流母线 800V 电压直接击穿了转子永磁体' },
          { id: 'd', label: 'q 轴电流 $I_q$ 过小导致永磁体自动失磁' },
        ],
        correctId: 'b',
        explanation:
          '钕铁硼矫顽力具有强烈的负温度系数（N42H 约 $-0.56\\%/\\text{K}$）：$130^\\circ\\text{C}$ 下 $H_{cj}$ 从 $1350\\,\\text{kA/m}$ 断崖跌至 $\\approx 556\\,\\text{kA/m}$。若设计软件错误冻结 $25^\\circ\\text{C}$ 矫顽力，就会产生 $D_{\\text{demag}}=52\\%$ 的致命安全假象！工程上必须协同升级重稀土扩散牌号（N42UH）、优化弱磁电流并强化散热。',
      },
      {
        stage: 3,
        dim: 'prediction',
        domain: 'poe_sim',
        subtype: 'poe_predict',
        title: '关 3 · 8 极高速电机电频率数量级押注',
        badge: 'POE 频域反演',
        type: 'slider',
        prompt:
          '对于一台 8 极（极对数 $p = 4$）800V 新能源车永磁同步电机，当机械转速达到 $n = 15000\\,\\text{rpm}$ 时，定子铁芯承受的交变磁场**电频率 $f_e$** 是多少赫兹（Hz）？',
        symbol: 'f_e(15000\\,\\text{rpm})',
        unit: 'Hz',
        min: 200,
        max: 2000,
        step: 25,
        defaultVal: 500,
        target: 1000,
        tolerance: 100,
        explanation:
          '同步电频率 $f_e = \\frac{p \\cdot n}{60} = \\frac{4 \\times 15000}{60} = 1000\\,\\text{Hz}$。在 $1\\,\\text{kHz}$ 基频（外加 10–20 kHz SiC PWM 开关谐波）下，涡流铁损比 50 Hz 工业电机放大了 $(1000/50)^2 = 400$ 倍！',
      },
      {
        stage: 4,
        dim: 'counterfactual',
        domain: 'counterfactual',
        subtype: 'axiom_toggle',
        title: '关 4 · 800V 高速高功全红线协同验收',
        badge: '实机工况验收',
        type: 'live_tune',
        prompt:
          '请在上方 800V 电机多物理场仿真器中，保持高速高功工况（**$n \\ge 12000\\,\\text{rpm}$ 且输出功率 $P_{\\text{out}} \\ge 120\\,\\text{kW}$**）并**关闭所有反事实开关**，协同调整弱磁电流 $I_d$、转矩电流 $I_q$、硅钢片厚度 $t_{\\text{lam}}$、永磁体牌号与水套冷却 $h_{\\text{jacket}}$，使 **调制比 $\\le 1.00$、绕组温度 $\\le 165^\\circ\\text{C}$、退磁比 $\\le 75\\%$（且 $T_{\\text{mag}} \\le 150^\\circ\\text{C}$）、效率 $\\ge 92\\%$** 全部达标，点击「提交工况验收」！',
        hint: '建议路径：保持 14000 rpm，将 I_d 调至 -200 ~ -230 A、I_q 调至 135 ~ 160 A 拉入电压椭圆；硅钢片选 0.20 mm 或 0.27 mm；永磁体切换 N42UH；水套冷却 h_jacket 提升至 ≥ 3400 W/(m²·K)。',
        explanation:
          '恭喜通关！你成功在 800V 高速区打通了电磁-热-退磁强耦合死结：矢量落入电压椭圆、超薄硅钢压制千赫兹涡流、N42UH 与强冷却共同守住了退磁和绝缘双红线。',
      },
    ],
    anchoredTopics: [
      { id: 'em-maxwell', code: 'EM-02', title: '麦克斯韦方程组、位移电流与电磁波辐射', role: '法拉第电磁感应与硅钢片涡流 f² 损耗根源' },
      { id: 'em-fields', code: 'EM-01', title: '库仑高斯定律、静电场与电势多极展开', role: '气隙磁场与 DQ 轴磁链电压矢量建模' },
      { id: 'cnd-mott-spin', code: 'CND-05', title: '量子磁性、巨磁阻自旋电子学与莫特强关联电子', role: '钕铁硼铁磁交换作用与高温矫顽力退化机制' },
      { id: 'thm-noneq', code: 'THM-04', title: '涨落耗散定理、布朗运动与非平衡统计', role: '铜阻焦耳耗散与双节点电-热非线性反馈平衡' },
    ],
    firstPrinciples: {
      axioms: [
        '法拉第电磁感应定律与派克 DQ 同步旋转坐标系电压/转矩方程',
        'Steinmetz 磁滞与涡流损耗律（涡流耗散正比于片厚平方与频率平方）',
        '铁磁材料内禀矫顽力热退化律与双节点稳态热网络能量守恒',
      ],
      invariants: [
        '800V SVPWM 电压极限椭圆随电角速度 ω_e 按 1/ω_e 收缩的标度律',
        '稳态热流守恒：定转子总电磁损耗等于水套与轴端散热总通量',
      ],
      limits: [
        '不弱磁（I_d → 0）时高速反电势 ω_e ψ_f 突破 V_max 引发电压失控',
        '高温叠加过强负 I_d 跨越磁体退磁膝点（D_demag → 1）引发不可逆永久失磁',
      ],
      counterexamples: [
        '关闭高频涡流 f² 平方律按低频线性外推，会把 17000 rpm 铁损低估近十倍并掩盖绕组过热',
        '冻结 25°C 矫顽力会令高温强弱磁工况呈现 D_demag ≈ 52% 的虚假安全，实战中瞬间退磁报废',
      ],
      domainSummary: '800V 新能源车永磁同步电机电磁-热-不可逆退磁多物理场耦合（工程电磁学 × 传热学 × 磁性材料）',
    },
  },

  {
    id: 'ev-battery-thermal-runaway',
    code: 'WS-04',
    title: '动力电池 4C 超充与热失控传播边界',
    shortTitle: '电池 4C 超充与热失控',
    subtitle: 'Bernardi 焦耳极化生热、Semenov-Arrhenius 热爆炸分岔相图与气凝胶针刺阻断',
    domains: ['电化学传热', '非线性动力学', '相变与失稳'],
    primaryTopicId: 'thm-phase',
    primaryPillarId: 'thermodynamics',
    tagline:
      '4C 超充把单颗电芯瞬间变成 300–700 W 热源：一旦液冷斜率失守，Arrhenius 指数副反应将触发 Semenov 鞍结分岔热爆炸；而在单芯针刺灾难中，气凝胶厚度决定全包生与死。',
    heroFormulaLatex:
      '\\dot{Q}_{\\text{gen}}(T) = I^2 R_{\\text{int}}(T) + \\sum_i Q_i A_i e^{-E_{a,i}/(R_g T)}, \\quad \\dot{Q}_{\\text{cool}}(T) = h_{\\text{cool}} A_{\\text{cool}}(T - T_{\\text{cool}})',
    redlines: [
      { id: 'tpeak', label: '稳态峰值温度', symbol: 'T_{\\text{peak}}', limitText: '≤ 52 °C' },
      { id: 'semenov', label: 'Semenov 风险比', symbol: '\\text{Se}/\\text{Se}_{\\text{crit}}', limitText: '≤ 0.65' },
      { id: 'dtpack', label: '电芯内外温差', symbol: '\\Delta T_{\\text{pack}}', limitText: '≤ 6.0 °C' },
      { id: 'tadj', label: '针刺邻芯峰值', symbol: 'T_{\\text{adj}}', limitText: '≤ 95 °C' },
    ],
    formulaCapsule: [
      {
        label: 'Bernardi 电芯生热与倍率/温度极化',
        latex: '\\dot{Q}_{\\text{elec}} = I^2 R_{\\text{int}}(T, C) - I T \\frac{\\partial U}{\\partial T}',
        note: '大电流超充使焦耳热按 C² 暴涨，叠加低温离子阻抗与高倍率浓差极化',
      },
      {
        label: 'Semenov-Arrhenius 副反应自生热',
        latex: '\\dot{Q}_{\\text{rxn}}(T) = Q_{\\text{sei}} A_{\\text{sei}} e^{-E_{a1}/(R_g T)} + Q_{\\text{an}} A_{\\text{an}} e^{-E_{a2}/(R_g T)}',
        note: 'SEI 膜分解与负极/正极链式放热呈指数级暴涨，是热爆炸的微观引擎',
      },
      {
        label: 'Semenov 临界切点失稳判据',
        latex: '\\dot{Q}_{\\text{gen}}(T_{\\text{tan}}) = \\dot{Q}_{\\text{cool}}(T_{\\text{tan}}), \\quad \\left.\\frac{d\\dot{Q}_{\\text{gen}}}{dT}\\right|_{T_{\\text{tan}}} = G_{\\text{cool}}',
        note: '产热曲线与散热直线相切即发生鞍结分岔：Se/Se_crit ≥ 1 后稳态解彻底消失',
      },
      {
        label: 'Biot 数温差与气凝胶热阻阻断',
        latex: '\\mathrm{Bi} = \\frac{h_{\\text{cool}} L_c}{k_{\\text{cell}}}, \\quad R_{\\text{aero}} = \\frac{t_{\\text{aero}}/k_{\\text{aero}} + R_c}{A_{\\text{face}}}',
        note: '低导热电芯在大热流下内部温差拉大；足厚气凝胶隔热垫将单芯针刺锁死在单点',
      },
    ],
    fiveSteps: [
      {
        step: 1,
        title: '尺度与无量纲数',
        tag: 'C-RATE & SEMENOV NUMBER',
        summary:
          '一颗 $100\\,\\text{Ah}$ 动力电芯以 $4.5\\,\\text{C}$ 超充，电流直逼 $450\\,\\text{A}$——由于焦耳热 $\\dot{Q} = I^2 R$ 按电流平方增长，$4.5\\,\\text{C}$ 生热功率是 $1\\,\\text{C}$ 慢充的 **20 倍以上**！两大核心无量纲数主宰全局：毕奥数 $\\mathrm{Bi} = h_{\\text{cool}} L_c / k_{\\text{cell}}$ 控制电芯核心到表面的内部温差 $\\Delta T_{\\text{pack}}$；无量纲 Semenov 失控比 $\\text{Se}/\\text{Se}_{\\text{crit}}$ 度量系统距离指数热爆炸切点的安全裕度。',
      },
      {
        step: 2,
        title: '瓶颈与竞争机制',
        tag: 'NONLINEAR COMPETITION',
        summary:
          '热平衡本质是「凸函数」与「直线」的生死博弈：线性散热 $\\dot{Q}_{\\text{cool}} = G_{\\text{cool}}(T - T_{\\text{cool}})$ 对抗含 Arrhenius 指数项的非线性产热 $\\dot{Q}_{\\text{gen}}(T)$。NCM811 高镍三元正极活化能 $E_a$ 较低，SEI 膜在 $95\\text{–}110^\\circ\\text{C}$ 即剧烈放热；一旦内阻偏高且液冷偏弱，工作点被推至鞍点 $T_{\\text{crit}}$ 附近，微弱扰动就会引发不可逆热失控。',
      },
      {
        step: 3,
        title: '数量级反演',
        tag: 'HEAT BUDGET INVERSION',
        summary:
          '以 $4.5\\,\\text{C}$（$450\\,\\text{A}$）为例：若有效内阻高达 $3.1\\,\\text{m}\\Omega$，单芯产热即突破 $630\\,\\text{W}$，不仅需要超 $20\\,\\text{W/K}$ 散热导纳，更会让电芯内部温差 $\\Delta T_{\\text{pack}}$ 轻松突破 $12^\\circ\\text{C}$ 红线！反向计算可知，欲守住 $\\Delta T_{\\text{pack}} \\le 6^\\circ\\text{C}$ 与 $T_{\\text{peak}} \\le 52^\\circ\\text{C}$，必须先靠全极耳/低阻电解液把基准内阻压至 $\\le 0.8\\,\\text{m}\\Omega$，将单芯生热砍至 $250\\text{–}300\\,\\text{W}$ 量级。',
      },
      {
        step: 4,
        title: 'Pareto 权衡窗口',
        tag: 'THERMAL SAFETY WINDOW',
        summary:
          '4C+ 超充安全窗口需要「降热源 + 强液冷 + 选稳态体系 + 筑防火墙」四重协同：降低基准内阻 $R_{\\text{int}} \\le 0.8\\,\\text{m}\\Omega$ 同步压低 $T_{\\text{peak}}$ 与 $\\Delta T_{\\text{pack}}$；双面强液冷 $h_{\\text{cool}} \\ge 320\\,\\text{W/(m}^2\\cdot\\text{K)}$、进液 $18\\text{–}24^\\circ\\text{C}$ 抬高散热直线斜率；选用 LFP（橄榄石 P-O 键高活化能）或深度优化散热的 NCM；电芯间铺设 $\\ge 2.5\\text{–}3.5\\,\\text{mm}$ 气凝胶隔热垫将单芯针刺邻芯峰值压在 $95^\\circ\\text{C}$ 以内。',
      },
      {
        step: 5,
        title: '物理失效边界',
        tag: 'BIFURCATION & CASCADE',
        summary:
          '两类灾难性非线性边界：① **Semenov 鞍结分岔**（$\\text{Se}/\\text{Se}_{\\text{crit}} \\ge 1$ 时稳态工作点与不稳定鞍点碰撞湮灭，温度呈指数逃逸至 $450\\text{–}800^\\circ\\text{C}$）；② **多米诺热蔓延**（单芯内短路/针刺释放兆焦级化学能，若气凝胶隔热垫过薄 $< 1.5\\,\\text{mm}$，穿壁热流把邻芯顶过 $95^\\circ\\text{C}$ 直至越过其自身 $T_{\\text{crit}}$，诱发整包链式爆燃）。',
      },
    ],
    challenges: [
      {
        stage: 1,
        dim: 'scaling',
        domain: 'dojo_fp',
        subtype: 'dim_scaling_audit',
        title: '关 1 · 4C 超充焦耳生热与 Semenov 分岔判别',
        badge: '标度与失稳',
        type: 'mcq',
        prompt:
          '将动力电池充电倍率从 $1\\,\\text{C}$ 提升至 $4\\,\\text{C}$ 实施超充（若暂忽略极化内阻进一步上升），电芯欧姆焦耳生热功率 $\\dot{Q}_{\\text{ohmic}} = I^2 R$ 会如何变化？在 Semenov 热平衡相图中，当散热直线与指数产热曲线由「双交点」退化为「相切」意味着什么？',
        options: [
          { id: 'a', label: '焦耳热变为 4 倍；相切点表示电池进入最高效充电态' },
          { id: 'b', label: '焦耳热至少暴涨 16 倍（含倍率极化更高）；相切即 Semenov 鞍结分岔临界点（$\\text{Se}/\\text{Se}_{\\text{crit}}=1$），再稍增产热或降散热就会失去稳态解并爆发热失控' },
          { id: 'c', label: '焦耳热不变，因为总充入电量 Ah 相同；相切点只表示冷却液沸腾' },
          { id: 'd', label: '焦耳热降为 1/4；相切点意味着 Arrhenius 副反应停止' },
        ],
        correctId: 'b',
        explanation:
          '由于 $\\dot{Q}_{\\text{ohmic}} = I^2 R \\propto C^2$，4C 超充的瞬时焦耳热至少是 1C 的 16 倍（叠加大倍率浓差极化可达 25 倍以上）。在 Semenov 相图上，切点对应 $\\dot{Q}_{\\text{gen}}=\\dot{Q}_{\\text{cool}}$ 且 $d\\dot{Q}_{\\text{gen}}/dT = G_{\\text{cool}}$ 的鞍结分岔：一旦越过切点，产热在所有温度下都大于散热，温度必然指数逃逸。',
      },
      {
        stage: 2,
        dim: 'falsification',
        domain: 'dojo_fp',
        subtype: 'limit_boundary_diag',
        title: '关 2 · 气凝胶隔热不足触发链式蔓延诊断',
        badge: '传播边界排雷',
        type: 'mcq',
        prompt:
          '切换至预设「隔热不足链式蔓延」（4.2C，NCM811，低内阻 $0.75\\,\\text{m}\\Omega$，气凝胶仅 $0.5\\,\\text{mm}$）。此时正常超充的三项指标（$T_{\\text{peak}}$、$\\text{Se}$、$\\Delta T_{\\text{pack}}$）全部达标，却在单芯针刺测试中宣告失败。为什么日常超充完全正常的电池包仍可能整包烧毁？',
        options: [
          { id: 'a', label: '因为 $0.5\\,\\text{mm}$ 气凝胶隔热热阻太小，无法阻挡故障芯 $780^\\circ\\text{C}$ 剧烈放热向邻芯的瞬态穿壁热流，把邻芯加热突破 $95^\\circ\\text{C}$ 红线甚至引燃链式蔓延' },
          { id: 'b', label: '因为超充倍率 4.2C 太低，把倍率提高到 6C 就能防止针刺蔓延' },
          { id: 'c', label: '因为液冷板在针刺时会把冷却水变成助燃剂' },
          { id: 'd', label: '因为 NCM811 的电芯内阻太低导致针刺温度升高' },
        ],
        correctId: 'a',
        explanation:
          '正常超充稳态与单芯极端故障传播是两套不同的物理约束！NCM811 单芯针刺峰值高达 $780^\\circ\\text{C}$，仅 $0.5\\,\\text{mm}$ 气凝胶无法提供足够的热阻 $R_{\\text{aero}} \\propto t_{\\text{aero}}/k_{\\text{aero}}$，瞬态漏热高达数百上千瓦，直接击穿邻芯安全线。必须配合足厚气凝胶（$\\ge 2.5\\text{–}3.5\\,\\text{mm}$）或更稳健的 LFP 体系实现「无热扩散」设计。',
      },
      {
        stage: 3,
        dim: 'prediction',
        domain: 'poe_sim',
        subtype: 'poe_predict',
        title: '关 3 · 4.5C 超充单芯焦耳产热数量级押注',
        badge: 'POE 产热反演',
        type: 'slider',
        prompt:
          '一颗 $100\\,\\text{Ah}$ 动力电芯以 $4.5\\,\\text{C}$ 超充（电流 $I = 450\\,\\text{A}$），若含极化后的有效内阻为 $R_{\\text{eff}} = 1.5\\,\\text{m}\\Omega$，该电芯的瞬时**焦耳生热功率 $\\dot{Q}_{\\text{ohmic}} = I^2 R_{\\text{eff}}$** 约为多少瓦（W）？',
        symbol: '\\dot{Q}_{\\text{ohmic}}',
        unit: 'W',
        min: 50,
        max: 700,
        step: 5,
        defaultVal: 150,
        target: 304,
        tolerance: 35,
        explanation:
          '代入焦耳定律 $\\dot{Q}_{\\text{ohmic}} = 450^2 \\times 1.5 \\times 10^{-3} = 303.75\\,\\text{W}$！一颗巴掌大的电芯发热堪比 3 台满载笔记本电脑，整包上百颗电芯超充热负荷高达数十千瓦，这就是 4C/5C 超充必须依赖双面液冷与全极耳低内阻工艺的硬核原因。',
      },
      {
        stage: 4,
        dim: 'counterfactual',
        domain: 'counterfactual',
        subtype: 'axiom_toggle',
        title: '关 4 · 4C+ 超充与热蔓延双防线实机验收',
        badge: '实机工况验收',
        type: 'live_tune',
        prompt:
          '请在上方动力电池多物理场仿真器中，保持超充倍率 **$C\\text{-rate} \\ge 4.0\\,\\text{C}$** 且**关闭所有反事实开关**，协同优化电芯内阻 $R_{\\text{int}}$、液冷换热系数 $h_{\\text{cool}}$、进液温度 $T_{\\text{cool}}$、化学体系与气凝胶厚度 $t_{\\text{aero}}$，使 **峰值温度 $T_{\\text{peak}} \\le 52^\\circ\\text{C}$、Semenov 比 $\\le 0.65$、内外温差 $\\Delta T_{\\text{pack}} \\le 6.0^\\circ\\text{C}$、针刺邻芯峰值 $T_{\\text{adj}} \\le 95^\\circ\\text{C}$** 四项红线同时进入绿区，点击「提交工况验收」！',
        hint: '建议路径：降低电芯基准内阻至 ≤ 0.80 mΩ（全极耳工艺），强化双面液冷 h_cool ≥ 320 W/(m²·K) 且 T_cool ≤ 24°C，气凝胶隔热垫增厚至 ≥ 2.8 mm（选用 LFP 或 NCM523/NCM811 均可稳定过关）。',
        explanation:
          '恭喜通关！你成功用第一性原理打通了 4C 超充热管理与无热扩散安全边界：既把稳态峰值与内外温差锁在舒适区，又在 Semenov 相图留出充裕抗失控裕度，并用气凝胶防火墙彻底阻断单芯针刺链式蔓延。',
      },
    ],
    anchoredTopics: [
      { id: 'thm-phase', code: 'THM-03', title: '伊辛模型、自发对称破缺与朗道相变理论', role: 'Semenov 鞍结分岔与突变失稳临界现象类比' },
      { id: 'thm-laws', code: 'THM-01', title: '热力学四大定律、卡诺循环与自由能判据', role: '电化学可逆熵热与非稳态能量守恒方程' },
      { id: 'thm-noneq', code: 'THM-04', title: '涨落耗散定理、布朗运动与非平衡统计', role: '电芯内部导热 Biot 数梯度与瞬态传热弛豫' },
      { id: 'ast-nonlinear', code: 'AST-05', title: '非线性波动、KdV 孤立子与图灵反应扩散自组织', role: 'Arrhenius 反应-扩散正反馈与热失控传播波' },
    ],
    firstPrinciples: {
      axioms: [
        'Bernardi 电池能量守恒方程（不可逆焦耳极化热 + 可逆反应熵热）',
        'Arrhenius 化学反应动力学指数律与 Semenov 热爆炸稳定性相图',
        '傅里叶瞬态导热方程、Biot 数内部温差标度与多层热阻隔热定律',
      ],
      invariants: [
        '焦耳产热随充电倍率平方缩放（Q̇_ohmic ∝ C²）',
        'Semenov 切点分岔不变量：Se/Se_crit = 1 标志稳定与不稳定平衡点合并湮灭',
      ],
      limits: [
        'Se/Se_crit → 1 时微扰即可将电芯推入不可逆热爆炸红区',
        't_aero → 0 时单芯针刺兆焦放热无阻传入邻芯，诱发整包多米诺链式热蔓延',
      ],
      counterexamples: [
        '关闭 Arrhenius 指数副反应会使 Semenov 比恒为零，彻底掩盖 120°C 以上热失控相变悬崖',
        '冻结内阻温度/倍率极化会腰斩 4.5C 焦耳产热估值，把必然热爆炸的危险设计误判为安全稳态',
      ],
      domainSummary: '动力电池 4C 超充焦耳-Arrhenius 热失控分岔与气凝胶传播阻断（电化学传热 × 非线性动力学 × 相变与失稳）',
    },
  },
];

/**
 * Evaluates Stage-4 live-tune acceptance criteria for WS-03 and WS-04.
 * Returns null if wsId is not handled by this module.
 */
export function evaluateStage4_34(wsId, labHandle) {
  if (wsId !== 'ev-motor-em-thermal' && wsId !== 'ev-battery-thermal-runaway') {
    return null;
  }
  if (!labHandle) {
    return { passed: false, passRatio: 0, items: [], message: '仿真器尚未初始化。' };
  }

  const solved = labHandle.getSolved();
  const rawState = labHandle.getState();
  const activeCf = Object.entries(rawState?.toggles || {})
    .filter(([, v]) => Boolean(v))
    .map(([k]) => k);

  if (wsId === 'ev-motor-em-thermal') {
    const items = [
      {
        label: '反事实开关全部关闭（真实物理）',
        ok: activeCf.length === 0,
        val: activeCf.length === 0 ? '真实物理' : `开启 ${activeCf.length} 项`,
      },
      {
        label: '高速高功工况 n ≥ 12000 rpm 且 P_out ≥ 120 kW',
        ok: solved.params.rpm >= 12000 && solved.pOutKw >= 120,
        val: `${Math.round(solved.params.rpm)} rpm · ${solved.pOutKw.toFixed(1)} kW`,
      },
      {
        label: '相电压调制比 V_ph/V_max ≤ 1.00',
        ok: solved.checks.volt,
        val: `${solved.vModRatio.toFixed(2)}`,
      },
      {
        label: '绕组稳态温度 T_w ≤ 165 °C',
        ok: solved.checks.tw,
        val: `${solved.tWindingC.toFixed(1)} °C`,
      },
      {
        label: '退磁风险比 D_demag ≤ 75% 且 T_mag ≤ 150 °C',
        ok: solved.checks.demag,
        val: `${(solved.demagRatio * 100).toFixed(1)}% · ${solved.tMagnetC.toFixed(0)}°C`,
      },
      {
        label: '系统效率 η ≥ 92%',
        ok: solved.checks.eff,
        val: `${solved.effPct.toFixed(1)}%`,
      },
    ];
    const passed = items.every((x) => x.ok);
    const passRatio = items.filter((x) => x.ok).length / items.length;
    return {
      passed,
      passRatio,
      items,
      message: passed
        ? '全部 6 项 800V 永磁同步电机电磁-热-退磁耦合红线验收通过！'
        : activeCf.length > 0
          ? '请先关闭反事实物理开关，再在真实电磁-热-退磁耦合模型下调参达标。'
          : '尚有红线未进入绿区，请协同优化弱磁电流 I_d、超薄硅钢片、永磁体牌号与水套散热。',
    };
  }

  // ev-battery-thermal-runaway
  const items = [
    {
      label: '反事实开关全部关闭（真实物理）',
      ok: activeCf.length === 0,
      val: activeCf.length === 0 ? '真实物理' : `开启 ${activeCf.length} 项`,
    },
    {
      label: '超充工况倍率 C-rate ≥ 4.0 C',
      ok: solved.params.cRate >= 4.0,
      val: `${solved.params.cRate.toFixed(1)} C`,
    },
    {
      label: '稳态电芯峰值温度 T_peak ≤ 52 °C',
      ok: solved.checks.tpeak,
      val: solved.isRunaway ? '热失控!' : `${solved.tPeakC.toFixed(1)} °C`,
    },
    {
      label: 'Semenov 失控比 Se/Se_crit ≤ 0.65',
      ok: solved.checks.semenov,
      val: `${solved.semenovRatio.toFixed(2)}`,
    },
    {
      label: '电芯内外温差 ΔT_pack ≤ 6.0 °C',
      ok: solved.checks.dtpack,
      val: `${solved.dtPackC.toFixed(2)} °C`,
    },
    {
      label: '单芯针刺邻芯峰值 T_adj ≤ 95 °C',
      ok: solved.checks.tadj,
      val: `${solved.tAdjPeakC.toFixed(1)} °C`,
    },
  ];
  const passed = items.every((x) => x.ok);
  const passRatio = items.filter((x) => x.ok).length / items.length;
  return {
    passed,
    passRatio,
    items,
    message: passed
      ? '全部 6 项动力电池 4C 超充与无热扩散工程红线验收通过！'
      : activeCf.length > 0
        ? '请先关闭反事实物理开关，再在真实电化学-热失控耦合模型下调参达标。'
        : '尚有红线未进入绿区，请协同压低电芯内阻、强化液冷散热并加厚气凝胶隔热层。',
  };
}
