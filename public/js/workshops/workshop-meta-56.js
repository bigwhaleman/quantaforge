// 格物天枢 · QuantaForge V3.3 — 工坊 5 & 6（大展弦比机翼气动弹性颤振 & 光刻机平台隔振热漂移）元数据与 Stage-4 验收评估

export const WORKSHOPS_56 = [
  {
    id: 'aerospace-beam-aeroelastic',
    code: 'WS-05',
    title: '大展弦比机翼结构力学与气动弹性颤振',
    shortTitle: '大展弦比机翼颤振',
    subtitle: '欧拉-伯努利悬臂翼盒弯曲、高次厚度刚度律与 2-DOF 弯-扭模态合并颤振',
    domains: ['结构力学', '气动弹性', '振动力学'],
    primaryTopicId: 'mec-osc',
    primaryPillarId: 'mechanics',
    tagline:
      '为了省油而不断拉长的机翼是一把双刃剑：展长四次方放大挠度、翼盒变薄引发平方/三次方刚度崩塌，而重心偏心更会在高速巡航中诱发弯-扭模态合并与毁灭性发散颤振。',
    heroFormulaLatex:
      '\\delta_{\\max} \\propto \\frac{q\\,c\\,C_L\\,L^4}{8\\,E\\,I}, \\quad \\det\\!\\big(\\mathbf{M}\\lambda^2 + \\mathbf{C}(V)\\lambda + \\mathbf{K}(V)\\big) = 0, \\quad \\frac{V_f}{V} \\ge 1.25',
    redlines: [
      { id: 'flutter', label: '颤振安全裕度', symbol: 'V_f / V', limitText: '≥ 1.25' },
      { id: 'deflect', label: '翼尖静态挠度比', symbol: '\\delta / L', limitText: '≤ 8.0 %' },
      { id: 'stress', label: '根部应力安全比', symbol: '\\sigma_{\\max}/\\sigma_y', limitText: '≤ 0.65' },
      { id: 'mass', label: '单翼结构质量', symbol: 'm_{\\text{wing}}', limitText: '≤ 1800 kg' },
    ],
    formulaCapsule: [
      {
        label: '欧拉-伯努利悬臂梁挠度与根部应力',
        latex: '\\delta_{\\max} \\propto \\frac{q\\,c\\,C_L\\,L^4}{8\\,E\\,I}, \\quad \\sigma_{\\max} = \\frac{M_{\\text{root}}\\,h/2}{I_{\\text{root}}}, \\quad q = \\frac{1}{2}\\rho_{\\text{air}} V^2',
        note: '翼尖挠度随半展长按 L⁴ 暴涨，且与巡航动压 q ∝ V² 成正比',
      },
      {
        label: '薄壁闭室翼盒惯性矩与抗扭常数',
        latex: 'I \\approx \\frac{1}{2}w_{\\text{eff}} t_{\\text{skin}} h^2 + \\frac{1}{6}t_{\\text{web}} h^3, \\quad J = \\frac{4 A_{\\text{enc}}^2}{\\oint ds/t}',
        note: '抗弯与抗扭刚度均对翼盒高度 h = (t/c)·c 呈强高次幂敏感',
      },
      {
        label: '2-DOF 弯-扭气动弹性耦合特征方程',
        latex: '\\begin{pmatrix}1 & x_\\alpha\\\\ x_\\alpha & r_\\alpha^2\\end{pmatrix}\\ddot{\\mathbf{q}} + \\mathbf{C}(V)\\dot{\\mathbf{q}} + \\begin{pmatrix}\\omega_{h0}^2 & \\kappa_a(V)\\\\ 0 & r_\\alpha^2\\omega_{\\theta 0}^2 - e\\kappa_a(V)\\end{pmatrix}\\mathbf{q} = \\mathbf{0}',
        note: '随空速 V 增大，扭转刚度软化使 ω_θ(V) 下压并向弯曲频率 ω_h(V) 靠拢合并',
      },
      {
        label: '比刚度与无量纲偏心距判据',
        latex: '\\mathrm{AR} = \\frac{2L}{c}, \\quad x_\\alpha = \\frac{x_{cg} - x_{ea}}{b}, \\quad \\text{比刚度} = \\frac{E}{\\rho}',
        note: 'x_α > 0（重心落后弹性轴）剧烈诱发颤振；前缘配重使 x_α ≤ 0 与 CFRP 高 E/ρ 是破局核心',
      },
    ],
    fiveSteps: [
      {
        step: 1,
        title: '尺度与无量纲数',
        tag: 'SCALES & ASPECT RATIO',
        summary:
          '大展弦比客机单翼半展长 $L = 18\\,\\text{m}$、弦长 $c = 3.0\\,\\text{m}$（展弦比 $\\mathrm{AR} = 2L/c = 12$），在 $10.5\\,\\text{km}$ 高空（$\\rho_{\\text{air}} = 0.388\\,\\text{kg/m}^3$）以 $V = 250\\,\\text{m/s}$ 巡航时，动压达 $q = \\frac{1}{2}\\rho_{\\text{air}} V^2 \\approx 12.1\\,\\text{kPa}$。关键无量纲量包括：翼盒相对厚度 $t/c$、弯扭频率比 $\\omega_{\\theta 0}/\\omega_{h0}$、重心-弹性轴偏心距 $x_\\alpha = (x_{cg}-x_{ea})/b$，以及决定「轻而硬」天花板的材料比刚度 $E/\\rho$。',
      },
      {
        step: 2,
        title: '瓶颈与竞争机制',
        tag: 'COALESCENCE FLUTTER',
        summary:
          '机翼并非静力学达标就安全！默认铝合金薄翼盒不仅面临静态挠度与根部弯矩超标，更致命的是**弯-扭气动弹性颤振**：当气动中心位于弹性轴之前且重心落在弹性轴之后（$x_\\alpha > 0$）时，随空速攀升，气动负刚度不断压低扭转频率 $\\omega_\\theta(V)$，使其与弯曲频率 $\\omega_h(V)$ 靠拢合并；两模态形成约 $90^\\circ$ 相位差，持续从高速气流中汲取能量，令阻尼 $g(V)$ 由负转正，爆发灾难性发散振荡！',
      },
      {
        step: 3,
        title: '数量级反演',
        tag: 'POWER-LAW SCALING',
        summary:
          '从几何标度律一眼看穿设计杠杆：悬臂挠度 $\\delta \\propto L^4/(E\\,t_{\\text{skin}}\\,h^2)$。若为了降低跨声速波阻把翼盒相对厚度 $t/c$ 从 $0.14$ 压薄到 $0.08$，惯性矩 $I$ 按 $h^2 \\sim h^3$ 骤降逾 $3\\times$，静态挠度直奔 $16\\%$ 以上！反之若单纯加厚铝合金蒙皮来补刚度，单翼质量立刻冲破 $1800\\,\\text{kg}$ 红线——必须换用比刚度高 $3.3\\times$ 的 CFRP 碳纤维复材。',
      },
      {
        step: 4,
        title: 'Pareto 权衡窗口',
        tag: 'STIFFNESS-MASS-FLUTTER',
        summary:
          '在「大展弦比高巡航速度 × 轻量化 × 静态强度 × 动态颤振裕度」四重约束下，可行设计窗口需三管齐下：① 切换高比刚度 CFRP 翼盒，同时把质量压在 $1000\\,\\text{kg}$ 级且大幅拉高 $\\omega_{h0}, \\omega_{\\theta 0}$；② 保持合理翼盒厚度 $t/c \\approx 0.13\\text{–}0.15$ 与蒙皮 $8\\text{–}10\\,\\text{mm}$ 锁定 $I$ 与 $J$；③ 通过机翼前缘质量配平将重心前移至弹性轴附近或略靠前（$x_\\alpha \\le 0$），彻底拆解弯-扭惯性耦合！',
      },
      {
        step: 5,
        title: '物理失效边界',
        tag: 'FAILURE BOUNDARIES',
        summary:
          '四大航空结构红线：① 气动弹性颤振墙（$V_f / V < 1.25$ 甚至 $g(V) > 0$，数秒内即可折断主翼）；② 超大柔性几何非线性墙（翼尖挠度 $\\delta/L > 8\\%$ 引发副翼反效与操纵失稳）；③ 翼根弯矩屈服墙（$\\sigma_{\\max}/\\sigma_y > 0.65$ 丧失 $1.5\\times$ 航空极限安全系数）；④ 结构超重墙（单翼 $m > 1800\\,\\text{kg}$ 吞噬航程与商载）。',
      },
    ],
    challenges: [
      {
        stage: 1,
        dim: 'scaling',
        domain: 'dojo_fp',
        subtype: 'dim_scaling_audit',
        title: '关 1 · 悬臂翼盒展长与厚度高次幂标度律',
        badge: '标度与量纲',
        type: 'mcq',
        prompt:
          '保持机翼弦长 $c$、巡航空速 $V$ 与蒙皮厚度 $t_{\\text{skin}}$ 不变，若把翼盒相对厚度 $t/c$ 减半（$h \\to h/2$），同时只按线性 $h^1$ 估算刚度会造成什么后果？真实物理中薄壁翼盒抗弯惯性矩 $I$ 与静态挠度 $\\delta_{\\max}$ 如何变化？',
        options: [
          { id: 'a', label: '真实 $I$ 随 $h^2 \\sim h^3$ 暴跌至约 $1/4 \\sim 1/8$，静态挠度激增 $4\\times$ 以上；线性估算会严重低估薄翼盒的刚度崩塌' },
          { id: 'b', label: '翼盒刚度只取决于蒙皮面积 $w t_{\\text{skin}}$，与上下蒙皮间距 $h$ 无关' },
          { id: 'c', label: '翼盒变薄反而降低迎风面积，因此静态弯曲挠度会同步减小一半' },
          { id: 'd', label: '抗弯刚度与 $h$ 严格呈线性正比，因此 $h$ 减半时挠度仅增加一倍' },
        ],
        correctId: 'a',
        explanation:
          '薄壁翼盒上下蒙皮距中性轴距离为 $\\pm h/2$，由平行轴定理贡献 $I_{\\text{skin}} = \\frac{1}{2} w_{\\text{eff}} t_{\\text{skin}} h^2$，腹板贡献 $\\frac{1}{6} t_{\\text{web}} h^3$。因此 $h$ 减半时 $I$ 骤降 $4\\times$ 以上，挠度暴涨逾 $4\\times$！可切开反事实开关 `ignore_cubic_thickness` 亲眼验证线性错算的欺骗性。',
      },
      {
        stage: 2,
        dim: 'falsification',
        domain: 'dojo_fp',
        subtype: 'limit_boundary_diag',
        title: '关 2 · 「静态全达标却空中解体」的颤振根源诊断',
        badge: '气动弹性排雷',
        type: 'mcq',
        prompt:
          '点击上方预设「重心后移弯扭颤振」（$V = 280\\,\\text{m/s}$、$t/c = 0.13$、$t_{\\text{skin}} = 9\\,\\text{mm}$、$x_{cg}-x_{ea} = +14\\%\\,c$），此时静态挠度、根部应力与质量**全部绿灯达标**，为何机翼依然发生剧烈发散颤振？最直接的物理根源是？',
        options: [
          { id: 'static', label: '因为巡航升力已经超过材料静态抗拉强度，属于静力拉断' },
          { id: 'coupling', label: '重心大幅落后于弹性轴（$x_\\alpha > 0$）引发强烈弯-扭耦合，高速下弯曲与扭转频率靠拢合并，气动阻尼 $g(V)$ 由负转正持续从气流吸能' },
          { id: 'thermal', label: '因为 $280\\,\\text{m/s}$ 亚声速气动加热融化了铝合金蒙皮' },
          { id: 'mass', label: '因为铝合金密度太小，导致机翼质量过轻飘起来' },
        ],
        correctId: 'coupling',
        explanation:
          '这就是经典气动弹性「弯-扭频率合并颤振」：即便静强度完全过关，重心靠后使 $x_\\alpha > 0$ 造成剧烈惯性-气动耦合，右图 V-ω 曲线中 $f_h(V)$ 与 $f_\\theta(V)$ 逼近合并、V-g 曲线穿越零轴进入 $g > 0$ 失稳区。把重心前移配平（$x_\\alpha \\le 0$）即可大幅推高 $V_f$！',
      },
      {
        stage: 3,
        dim: 'prediction',
        domain: 'poe_sim',
        subtype: 'poe_predict',
        title: '关 3 · 高空高速巡航动压数量级押注',
        badge: 'POE 量级估算',
        type: 'slider',
        prompt:
          '在 $10.5\\,\\text{km}$ 高空（空气密度 $\\rho_{\\text{air}} = 0.388\\,\\text{kg/m}^3$）以巡航空速 $V = 250\\,\\text{m/s}$ 飞行时，机翼承受的**巡航动压 $q = \\frac{1}{2}\\rho_{\\text{air}} V^2$** 约为多少千帕（$\\text{kPa}$）？',
        symbol: 'q_{\\text{cruise}}',
        unit: 'kPa',
        min: 2,
        max: 30,
        step: 0.5,
        defaultVal: 20,
        target: 12.1,
        tolerance: 2.0,
        explanation:
          '由 $q = \\frac{1}{2}\\rho_{\\text{air}} V^2 = 0.5 \\times 0.388 \\times 250^2 = 12125\\,\\text{Pa} \\approx 12.1\\,\\text{kPa}$。记住动压随 $V^2$ 平方增长：空速每提升 $20\\%$，气动载荷与失稳气动刚度就会猛增 $44\\%$！',
      },
      {
        stage: 4,
        dim: 'counterfactual',
        domain: 'counterfactual',
        subtype: 'axiom_toggle',
        title: '关 4 · 大展弦比高速机翼多物理场通关验收',
        badge: '实机工况验收',
        type: 'live_tune',
        prompt:
          '请在上方真实气动弹性仿真器中，保持**大展弦比高速巡航条件（$V \\ge 240\\,\\text{m/s}$ 且半展长 $L \\ge 16\\,\\text{m}$）并关闭所有反事实开关**，协同优化翼盒材料、相对厚度 $t/c$、蒙皮厚度 $t_{\\text{skin}}$ 与重心偏心 $x_{cg}-x_{ea}$，使 **颤振裕度 $V_f/V \\ge 1.25$、挠度比 $\\delta/L \\le 8.0\\%$、应力比 $\\sigma_{\\max}/\\sigma_y \\le 0.65$、单翼质量 $m \\le 1800\\,\\text{kg}$** 全部达标，点击「提交工况验收」！',
        hint: '建议路径：选用高比刚度 CFRP 碳纤维复材，设定合理翼盒厚度 t/c ≈ 0.13–0.15、蒙皮 8–10 mm，并通过前缘配重将重心偏心调至 ≤ 0% c（如 -2% c）。',
        explanation:
          '恭喜通关！你成功用高比刚度复材、几何刚度设计与前缘质量配平协同击败了大展弦比机翼的静力学变形、质量约束与弯-扭气动弹性颤振。',
      },
    ],
    anchoredTopics: [
      { id: 'mec-osc', code: 'MEC-02', title: '简谐振动、阻尼共振与耦合简正模', role: '2-DOF 弯-扭模态频率合并与负阻尼失稳根基' },
      { id: 'mec-lagrange', code: 'MEC-03', title: '最小作用量原理、拉格朗日方程与诺特定理', role: '广义坐标弯-扭耦合动力学方程推导' },
      { id: 'mec-rigid', code: 'MEC-05', title: '刚体转动、惯量张量与欧拉陀螺进动', role: '剖面转动惯量、弹性轴与质心偏心耦合' },
      { id: 'ast-fluid', code: 'AST-01', title: '纳维-斯托克斯方程、伯努利升力与雷诺湍流', role: '动压升力分布与非定常气动刚度/阻尼来源' },
    ],
    firstPrinciples: {
      axioms: [
        '欧拉-伯努利梁弯曲理论与 Bredt-Batho 闭室薄壁扭转理论',
        '拉格朗日广义坐标 2-DOF 弯-扭耦合动力学方程',
        '非保守气动升力/力矩与结构弹性恢复力的特征值稳定性判据',
      ],
      invariants: [
        '静挠度标度律 δ/L ∝ q L³ / (E t_skin h²) 与动压平方律 q = ½ρV²',
        '颤振边界特征值判据 Re(λ) = 0（等价于气动弹性阻尼 g(V_f) = 0）',
      ],
      limits: [
        't/c → 0 时翼盒惯性矩按 h²~h³ 崩塌，静挠度与根部应力同时失控',
        'x_α > 0 且 V → V_f 时弯曲与扭转模态合并，阻尼穿越零轴引爆颤振',
        '铝合金单靠加厚蒙皮硬抗刚度会撞上 1800 kg 质量墙',
      ],
      counterexamples: [
        '切断弯-扭耦合（令偏心耦合归零）会使颤振临界速度虚高并完全掩盖失稳',
        '将翼盒抗弯惯性矩错降为线性 h¹ 会掩盖薄翼盒的平方/三次方刚度崩塌',
      ],
      domainSummary: '大展弦比高速机翼欧拉-伯努利结构力学与 2-DOF 弯-扭气动弹性颤振协同设计',
    },
  },

  {
    id: 'litho-stage-isolation-thermal',
    code: 'WS-06',
    title: '光刻机精密光学平台隔振与微热漂移控制',
    shortTitle: '光刻机隔振与热漂移',
    subtitle: '被动阻尼高频悖论、主动天钩 Skyhook 隔振、微晶玻璃超低 CTE 与 Edlén 激光干涉预算',
    domains: ['振动力学', '热膨胀物理', '精密光学'],
    primaryTopicId: 'mec-osc',
    primaryPillarId: 'mechanics',
    tagline:
      '在 15 nm 厂房微振与毫开尔文温漂中守住 1.80 nm 套刻红线：调高被动阻尼却毁掉高频隔振、区区 80 mK 温差让铝台膨胀半微米，唯有「主动天钩 + Zerodur + 真空光路」能破局。',
    heroFormulaLatex:
      'T(r) = \\sqrt{\\frac{1 + (2\\zeta r)^2}{(1-r^2)^2 + (2(\\zeta+\\zeta_{\\text{sky}})r)^2}}, \\quad \\Delta x_{\\text{th}} = \\alpha_{\\text{CTE}} L \\Delta T, \\quad \\text{Overlay} = \\sqrt{\\sigma_{\\text{vib}}^2 + \\Delta x_{\\text{th}}^2 + \\sigma_{\\text{air}}^2}',
    redlines: [
      { id: 'overlay', label: '总套刻误差预算', symbol: '\\text{Overlay}', limitText: '≤ 1.80 nm' },
      { id: 'hfAtten', label: '30 Hz 高频隔振', symbol: 'T(30\\,\\text{Hz})', limitText: '≤ -28.0 dB' },
      { id: 'resPeak', label: '共振峰放大', symbol: 'T_{\\max}', limitText: '≤ +3.5 dB' },
      { id: 'thermal', label: '热膨胀微漂移', symbol: '\\Delta x_{\\text{th}}', limitText: '≤ 1.00 nm' },
    ],
    formulaCapsule: [
      {
        label: '被动隔振传递率与高频阻尼悖论',
        latex: 'T_{\\text{pass}}(r) = \\sqrt{\\frac{1 + (2\\zeta r)^2}{(1 - r^2)^2 + (2\\zeta r)^2}}, \\quad r = \\frac{f}{f_n}',
        note: '增大被动阻尼 ζ 虽能压低共振峰，却因分子 2ζr 将高频滚降从 -40 dB/dec 恶化为 -20 dB/dec',
      },
      {
        label: '主动天钩阻尼 Skyhook 传递率',
        latex: 'T_{\\text{sky}}(r) = \\sqrt{\\frac{1 + (2\\zeta r)^2}{(1 - r^2)^2 + (2(\\zeta + \\zeta_{\\text{sky}})r)^2}}',
        note: '对惯性系施加 -c_sky·ẋ 阻尼仅增大分母不污染分子：同时压平共振峰并保留 -40 dB/dec 陡峭滚降',
      },
      {
        label: '地面微振 PSD 频域积分',
        latex: '\\sigma_{\\text{vib}} = \\sqrt{\\int_{1\\,\\text{Hz}}^{100\\,\\text{Hz}} |T(f)|^2\\,S_g(f)\\,df}',
        note: '只有压低 f_n 使 √2 f_n 远低于厂房主频段，并在高频保持深衰减，才能把 15 nm 地振压至亚纳米',
      },
      {
        label: '热膨胀漂移与 Edlén 干涉仪总套刻预算',
        latex: '\\Delta x_{\\text{th}} = \\alpha_{\\text{CTE}} L_{\\text{metro}} \\Delta T, \\quad \\text{Overlay} = \\sqrt{\\sigma_{\\text{vib}}^2 + \\Delta x_{\\text{th}}^2 + \\sigma_{\\text{air}}^2}',
        note: '铝合金 α=23 ppm/K、殷钢 1.2 ppm/K、Zerodur 0.02 ppm/K；空气折射率扰动须靠氦气或真空消除',
      },
    ],
    fiveSteps: [
      {
        step: 1,
        title: '尺度与无量纲数',
        tag: 'SCALES & FREQUENCY RATIO',
        summary:
          '先进制程光刻机允许的套刻预算仅 $\\text{Overlay} \\le 1.80\\,\\text{nm}$（约 $10$ 个硅原子间距），而晶圆厂洁净室地基全频段微振仍达 $15\\,\\text{nm}$ RMS（主能量集中在 $8\\text{–}40\\,\\text{Hz}$）。核心无量纲比是频率比 $r = f/f_n$：被动隔振只有当 $r > \\sqrt{2}$ 时才开始衰减（$T < 0\\,\\text{dB}$），因此固有频率 $f_n$ 必须下探至 $1.5\\text{–}2.5\\,\\text{Hz}$ 量级！',
      },
      {
        step: 2,
        title: '瓶颈与竞争机制',
        tag: 'PASSIVE DAMPING PARADOX',
        summary:
          '光刻平台面临经典「**被动阻尼悖论**」：被动减振器连接在平台与振动地基之间，阻尼力 $-c(\\dot{x}-\\dot{x}_g)$ 会在高频把地基速度直接「硬传」给平台（传递率分子出现 $2\\zeta r$）。减小 $\\zeta$ 会令共振峰飙升至 $+18\\,\\text{dB}$；增大 $\\zeta$ 压平共振峰，却把 $30\\,\\text{Hz}$ 高频隔振从 $-40\\,\\text{dB/dec}$ 破坏为 $-20\\,\\text{dB/dec}$，两头堵死！唯有引入对惯性空间的**主动天钩阻尼 Skyhook**（$-c_{\\text{sky}}\\dot{x}$），才能彻底解耦共振抑制与高频隔振。',
      },
      {
        step: 3,
        title: '数量级反演',
        tag: 'THERMAL & EDLÉN BUDGET',
        summary:
          '即使振动降到零，热与光路也能瞬间击穿纳米预算！在 $L_{\\text{metro}} = 0.30\\,\\text{m}$ 晶圆基线上，区区 $\\Delta T = 80\\,\\text{mK}$ 温漂就会让铝合金（$23\\,\\text{ppm/K}$）膨胀 $552\\,\\text{nm}$；哪怕换用低膨胀殷钢（$1.2\\,\\text{ppm/K}$），$35\\,\\text{mK}$ 仍漂移 $12.6\\,\\text{nm}$！唯有微晶玻璃 Zerodur（$0.02\\,\\text{ppm/K}$）配合 $\\le 20\\,\\text{mK}$ 温控才能压到 $0.1\\,\\text{nm}$ 级。同时常压空气的 Edlén 折射率扰动自带 $\\sim 2\\text{–}3\\,\\text{nm}$ 光程误差，必须升级为高纯氦气吹扫或 EUV 真空腔。',
      },
      {
        step: 4,
        title: 'Pareto 权衡窗口',
        tag: 'MULTI-PHYSICS CO-DESIGN',
        summary:
          '纳米级光刻平台必须四维协同收口：① 气浮隔振下探至 $f_n \\approx 1.4\\text{–}2.4\\,\\text{Hz}$ 且保持低被动阻尼 $\\zeta \\le 0.08$ 以保护 $-40\\,\\text{dB/dec}$ 高频滚降；② 开启主动天钩阻尼 $\\text{Skyhook} \\approx 0.45\\text{–}0.70$ 彻底削平共振峰；③ 计量框架换用超低膨胀 Zerodur 并控制温漂 $\\Delta T \\le 30\\,\\text{mK}$；④ 激光干涉仪光路切入氦气吹扫或 EUV 真空腔消除空气折射率抖动。',
      },
      {
        step: 5,
        title: '物理失效边界',
        tag: 'FAILURE BOUNDARIES',
        summary:
          '四大精密光刻红线：① 套刻失准墙（$\\text{Overlay} > 1.80\\,\\text{nm}$ 直接导致芯片多层金属互联短路/断路良率归零）；② 高频透射墙（$T(30\\,\\text{Hz}) > -28\\,\\text{dB}$ 使洁净室风机/泵振直灌光学镜组）；③ 低频共振放大墙（$T_{\\max} > +3.5\\,\\text{dB}$ 令平台随步进扫描加减速剧烈晃动）；④ 毫开尔文热漂墙（$\\Delta x_{\\text{th}} > 1.00\\,\\text{nm}$ 引发整片晶圆曝光畸变）。',
      },
    ],
    challenges: [
      {
        stage: 1,
        dim: 'scaling',
        domain: 'dojo_fp',
        subtype: 'dim_scaling_audit',
        title: '关 1 · 被动隔振高频滚降斜率与「被动阻尼悖论」',
        badge: '频域标度律',
        type: 'mcq',
        prompt:
          '在纯被动隔振传递率 $T_{\\text{pass}}(r) = \\sqrt{\\frac{1+(2\\zeta r)^2}{(1-r^2)^2+(2\\zeta r)^2}}$ 中，为什么大幅调高被动阻尼比 $\\zeta$（例如从 $0.06$ 增至 $0.55$）会破坏 $30\\,\\text{Hz}$ 高频隔振性能？而主动天钩阻尼 Skyhook 为何能打破这一魔咒？',
        options: [
          { id: 'a', label: '被动阻尼力正比于相对速度 $\\dot{x}-\\dot{x}_g$，在传递率分子引入 $2\\zeta r$ 项使高频滚降从 $-40\\,\\text{dB/dec}$ 退化为 $-20\\,\\text{dB/dec}$；天钩阻尼仅与绝对速度 $\\dot{x}$ 成正比，只压低共振分母不污染分子' },
          { id: 'b', label: '增大被动阻尼会让弹簧固有频率 $f_n$ 线性上升到 $30\\,\\text{Hz}$ 引发共振' },
          { id: 'c', label: '被动阻尼在高频段完全不起作用，高频衰减只与平台总质量有关' },
          { id: 'd', label: '天钩阻尼通过提高环境气压来增强空气阻尼，从而消除共振' },
        ],
        correctId: 'a',
        explanation:
          '当 $r \\gg 1$ 且 $2\\zeta r \\gg 1$ 时，$T_{\\text{pass}}(r) \\approx 2\\zeta / r$（每十倍频仅衰减 $-20\\,\\text{dB}$），而天钩阻尼 $T_{\\text{sky}}(r) \\approx 1 / r^2$（保持陡峭的 $-40\\,\\text{dB/dec}$）且能将共振峰压平到 $0\\,\\text{dB}$ 附近！可切换预设「被动高阻尼高频失效」并试切 `ignore_hf_damping_penalty` 直观对比。',
      },
      {
        stage: 2,
        dim: 'falsification',
        domain: 'dojo_fp',
        subtype: 'limit_boundary_diag',
        title: '关 2 · 默认铝合金-空气平台的第一误差源诊断',
        badge: '误差预算排雷',
        type: 'mcq',
        prompt:
          '观察上方默认工况（$f_n = 6\\,\\text{Hz}$、$\\zeta = 0.06$、铝合金平台、常压空气、$\\Delta T = 80\\,\\text{mK}$），总套刻误差飙升至 $550\\,\\text{nm}$ 以上。在此工况下，吃掉误差预算绝对大头的**第一主导误差项**是？',
        options: [
          { id: 'vib', label: '地面 $15\\,\\text{nm}$ 微振经过 $6\\,\\text{Hz}$ 共振放大后的振动残余（约 $14\\,\\text{nm}$）' },
          { id: 'thermal', label: '铝合金高热膨胀系数（$23\\,\\text{ppm/K}$）在 $80\\,\\text{mK}$ 波动下的热膨胀漂移（高达 $552\\,\\text{nm}$）' },
          { id: 'air', label: '常压空气 Edlén 折射率扰动（约 $3.4\\,\\text{nm}$）' },
          { id: 'quantum', label: '激光光子散粒噪声极限（$< 0.05\\,\\text{nm}$）' },
        ],
        correctId: 'thermal',
        explanation:
          '$\\Delta x_{\\text{th}} = 23\\times 10^{-6} \\times 0.30\\,\\text{m} \\times 0.080\\,\\text{K} = 552\\,\\text{nm}$，比 $1.80\\,\\text{nm}$ 红线高出 $300$ 倍！若打开反事实开关 `ignore_cte_thermal`，误差会瞬间假降至 $14.7\\,\\text{nm}$，直观暴露忽略材料热物理的灾难性盲区。',
      },
      {
        stage: 3,
        dim: 'prediction',
        domain: 'poe_sim',
        subtype: 'poe_predict',
        title: '关 3 · 殷钢计量框架毫开尔文热漂移反演押注',
        badge: 'POE 纳米量级估算',
        type: 'slider',
        prompt:
          '将 $300\\,\\text{mm}$ 基线（$L_{\\text{metro}} = 0.30\\,\\text{m}$）的平台换用经典低膨胀金属**殷钢 Invar-36**（$\\alpha_{\\text{CTE}} = 1.2\\,\\text{ppm/K}$），在洁净室 $\\Delta T = 35\\,\\text{mK}$ 温漂下，其线性热膨胀微漂移 $\\Delta x_{\\text{th}} = \\alpha_{\\text{CTE}} L_{\\text{metro}} \\Delta T$ 约为多少纳米（$\\text{nm}$）？',
        symbol: '\\Delta x_{\\text{th}}(\\text{Invar})',
        unit: 'nm',
        min: 0.5,
        max: 40,
        step: 0.5,
        defaultVal: 25,
        target: 12.6,
        tolerance: 2.2,
        explanation:
          '$\\Delta x_{\\text{th}} = 1.2\\times 10^{-6} \\times 0.30 \\times 35\\times 10^{-3}\\,\\text{m} = 12.6\\times 10^{-9}\\,\\text{m} = 12.6\\,\\text{nm}$——依然超过 $1.00\\,\\text{nm}$ 红线十余倍！这就是为何 EUV 光刻机计量框必须采用零膨胀微晶玻璃 Zerodur（$0.02\\,\\text{ppm/K}$）。',
      },
      {
        stage: 4,
        dim: 'counterfactual',
        domain: 'counterfactual',
        subtype: 'axiom_toggle',
        title: '关 4 · EUV 级光刻平台全红线实机调参验收',
        badge: '实机工况验收',
        type: 'live_tune',
        prompt:
          '请在上方真实光刻平台仿真器中，**关闭所有反事实开关**，协同调整气浮固有频率 $f_n$、被动阻尼比 $\\zeta$、主动天钩增益 Skyhook、温控精度 $\\Delta T$、基底材料与干涉光路介质，使 **总套刻 $\\text{Overlay} \\le 1.80\\,\\text{nm}$、30 Hz 隔振 $T(30\\,\\text{Hz}) \\le -28.0\\,\\text{dB}$、共振峰 $T_{\\max} \\le +3.5\\,\\text{dB}$、热漂移 $\\Delta x_{\\text{th}} \\le 1.00\\,\\text{nm}$** 全部进入绿区，点击「提交工况验收」！',
        hint: '建议路径：基底换 Zerodur 微晶玻璃，光路切高纯氦气吹扫或 EUV 真空，气浮 f_n 调至 1.6–2.4 Hz，保持低被动阻尼 ζ ≈ 0.05–0.08 并拉起主动天钩 Skyhook ≥ 0.45，温控 ΔT ≤ 40 mK。',
        explanation:
          '恭喜通关！你成功协同打通了主动天钩隔振、零膨胀微晶玻璃与洁净光路三大精密工程关卡，将平台总套刻预算精确锁死在亚两纳米 EUV 窗口内。',
      },
    ],
    anchoredTopics: [
      { id: 'mec-osc', code: 'MEC-02', title: '简谐振动、阻尼共振与耦合简正模', role: '基座激励隔振传递函数、共振峰与主动天钩控制' },
      { id: 'em-optics', code: 'EM-03', title: '波动光学、菲涅耳衍射与激光干涉测距', role: '激光外差干涉测距与空气折射率 Edlén 光程误差' },
      { id: 'thm-noneq', code: 'THM-04', title: '涨落耗散定理、布朗运动与非平衡统计', role: '环境微温波动、谱密度积分与噪声预算合成' },
      { id: 'cnd-phonon', code: 'CND-02', title: '晶格动力学、声子色散与准粒子涌现', role: '晶格非简谐振动导致的热膨胀系数 α_CTE 微观起源' },
    ],
    firstPrinciples: {
      axioms: [
        '线性受迫振动基座激励传递函数与惯性反馈天钩阻尼原理',
        '平稳随机过程功率谱密度（PSD）频域响应积分定理',
        '晶格非简谐热膨胀定律 ΔL/L = α_CTE ΔT 与激光干涉仪 Edlén 折射率色散关系',
      ],
      invariants: [
        '被动隔振起振边界 f > √2 f_n 与高频 -40 dB/dec vs -20 dB/dec 滚降斜率律',
        '统计独立误差源方和根（RSS）总套刻预算合成律',
      ],
      limits: [
        '纯被动高阻尼在压低共振峰的同时必然导致高频滚降恶化（被动阻尼悖论）',
        '铝合金与殷钢在毫开尔文温漂下均无法满足亚纳米级光刻热稳定红线',
        '常压空气折射率湍流为激光干涉测距设置 ~2 nm 以上的不可逾越噪声底',
      ],
      counterexamples: [
        '抹除被动阻尼分子 2ζr 高频项会伪造出无需天钩阻尼即可完美隔振的假象',
        '关闭热膨胀系数 α_CTE = 0 会掩盖铝合金平台数百纳米的灾难性热漂移',
      ],
      domainSummary: '光刻机精密光学平台主动天钩隔振、微晶玻璃超低热漂移与激光干涉光路多物理场控制',
    },
  },
];

/**
 * Stage-4 live acceptance evaluator for WS-05 & WS-06.
 * Mirrors evaluateStage4Acceptance() in workshop-engine.js; returns null for other workshop IDs.
 */
export function evaluateStage4_56(wsId, labHandle) {
  if (wsId !== 'aerospace-beam-aeroelastic' && wsId !== 'litho-stage-isolation-thermal') {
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

  if (wsId === 'aerospace-beam-aeroelastic') {
    const cruiseEnvelopeOk = solved.params.speedMs >= 240 && solved.params.spanM >= 16;
    const items = [
      {
        label: '反事实开关全部关闭（真实物理）',
        ok: activeCf.length === 0,
        val: activeCf.length === 0 ? '真实物理' : `开启 ${activeCf.length} 项`,
      },
      {
        label: '大展弦比高速工况（V ≥ 240 m/s 且 L ≥ 16 m）',
        ok: cruiseEnvelopeOk,
        val: `V=${Math.round(solved.params.speedMs)} m/s, L=${Number(solved.params.spanM).toFixed(1)} m`,
      },
      {
        label: '颤振安全裕度 V_f / V ≥ 1.25',
        ok: solved.checks.flutter,
        val: `${solved.flutterMargin.toFixed(2)}× (V_f=${solved.flutterSpeedMs.toFixed(0)} m/s)`,
      },
      {
        label: '翼尖静态挠度比 δ / L ≤ 8.0%',
        ok: solved.checks.deflect,
        val: `${solved.deflectPct.toFixed(2)}%`,
      },
      {
        label: '根部应力安全比 σ_max / σ_y ≤ 65%',
        ok: solved.checks.stress,
        val: `${(solved.stressRatio * 100).toFixed(1)}%`,
      },
      {
        label: '单翼结构质量 m_wing ≤ 1800 kg',
        ok: solved.checks.mass,
        val: `${Math.round(solved.massWingKg)} kg`,
      },
    ];
    const passed = items.every((x) => x.ok);
    const passRatio = items.filter((x) => x.ok).length / items.length;
    return {
      passed,
      passRatio,
      items,
      message: passed
        ? '全部 6 项大展弦比机翼结构-气动弹性工程红线验收通过！'
        : activeCf.length > 0
          ? '请先关闭反事实物理开关，再在真实弯-扭耦合与翼盒刚度模型下调参达标。'
          : !cruiseEnvelopeOk
            ? '请保持大展弦比高速巡航工况（V ≥ 240 m/s 且半展长 L ≥ 16 m）再提交验收。'
            : '尚有气动弹性或结构红线未进入绿区，请协同优化材料、翼盒厚度与重心偏心。',
    };
  }

  // litho-stage-isolation-thermal
  const items = [
    {
      label: '反事实开关全部关闭（真实物理）',
      ok: activeCf.length === 0,
      val: activeCf.length === 0 ? '真实物理' : `开启 ${activeCf.length} 项`,
    },
    {
      label: '总套刻误差预算 Overlay ≤ 1.80 nm',
      ok: solved.checks.overlay,
      val: `${solved.overlayNm.toFixed(2)} nm`,
    },
    {
      label: '30 Hz 高频隔振传递率 T(30 Hz) ≤ -28.0 dB',
      ok: solved.checks.hfAtten,
      val: `${solved.t30Db.toFixed(1)} dB`,
    },
    {
      label: '共振峰放大 T_max ≤ +3.5 dB',
      ok: solved.checks.resPeak,
      val: `+${solved.resPeakDb.toFixed(1)} dB`,
    },
    {
      label: '热膨胀微漂移 Δx_th ≤ 1.00 nm',
      ok: solved.checks.thermal,
      val: `${solved.thermalNm.toFixed(2)} nm`,
    },
  ];
  const passed = items.every((x) => x.ok);
  const passRatio = items.filter((x) => x.ok).length / items.length;
  return {
    passed,
    passRatio,
    items,
    message: passed
      ? '全部 5 项 EUV 级光刻平台隔振与微热漂移工程红线验收通过！'
      : activeCf.length > 0
        ? '请先关闭反事实物理开关，再在真实隔振与热膨胀物理模型下调参达标。'
        : '尚有纳米套刻、隔振或热漂移红线未达标，请协同优化天钩阻尼、Zerodur 基底与光路介质。',
  };
}
