// 格物天枢 · QuantaForge V3.0 — 全量 40 专题物理第一性原理五维骨架数据
// 严格遵循双站统一 Schema（tier: 'deep' | 'lite', domain: 'physics'）
// 键集合严格对应 curriculum-data.js 中全部 40/40 个真实 topic.id

export const PHYSICS_FIRST_PRINCIPLES = {
  // ==================== 1. 经典力学与分析力学 (5) ====================
  'mec-newton': {
    tier: 'lite',
    domain: 'physics',
    essenceQuestion: '为何自然规律锁定的是一阶加速度（二阶导数）而非位置或速度，且内力为何无法改变孤立系统的总账？',
    symmetry: {
      groupOrPrinciple: '伽利略时空群（空间平移、时间平移、空间旋转与匀速惯性助推）',
      conservedQuantity: '总动量 $\\vec{P}$、总角动量 $\\vec{L}$、机械能 $E$（保守系）与质心匀速运动',
      noetherLink: '空间均匀性导出动量守恒，各向同性导出角动量守恒；强牛顿第三定律保证成对内力与内力矩在求和时精准抵消。'
    },
    actionOrLaw: {
      name: '牛顿动力学与质点系守恒方程',
      latex: '\\vec{F}_{\\text{ext}} = \\frac{d\\vec{p}}{dt}, \\qquad \\vec{\\tau}_{\\text{ext}} = \\frac{d\\vec{L}}{dt}, \\qquad \\vec{F}_{ij} = -\\vec{F}_{ji}',
      variationalMeaning: '作为低速无约束极限下的欧拉-拉格朗日方程，它将动力学彻底局域化为二阶初值问题，由 $(\\vec{r}_0, \\vec{v}_0)$ 唯一锁定轨迹。'
    },
    dimensions: {
      keyScales: [
        { symbol: 'v_{\\text{esc}}', meaning: '引力逃逸特征速度 $\\sqrt{2GM/R}$', typicalOrder: '地球约 $11.2\\,\\text{km/s}$' },
        { symbol: 'T_{\\text{orb}}', meaning: '开普勒公转周期 $2\\pi\\sqrt{a^3/(GM)}$', typicalOrder: '近地轨道约 $5.4\\times 10^3\\,\\text{s}$' }
      ],
      dimensionlessGroups: [
        { name: '离心-引力比（轨道偏心率）', formula: 'e = \\sqrt{1 + \\frac{2EL^2}{m(GMm)^2}}', physicalMeaning: '决定轨道拓扑：$e=0$ 圆，$0<e<1$ 椭圆，$e=1$ 抛物线，$e>1$ 双曲线' },
        { name: '罗斯贝数（转动参考系）', formula: '\\mathrm{Ro} = \\frac{v}{2\\Omega L}', physicalMeaning: '$\\mathrm{Ro}\\ll 1$ 时科里奥利力主导宏观涡旋（如地球大气气旋）' }
      ]
    },
    limits: [
      { limitExpr: 'm_2 \\gg m_1', recovers: '重墙弹性反弹与单中心开普勒近似', explanation: '两体约化质量 $\\mu = m_1 m_2/(m_1+m_2)\\to m_1$，质心与重体几乎重合。' },
      { limitExpr: 'e_{\\text{rest}} \\to 0', recovers: '完全非弹性碰撞（动量守恒、动能最大耗散）', explanation: '质心系相对动能全部转化为热与形变，但总动量依然严格守恒。' }
    ],
    failureBoundary: {
      criterion: 'v/c \\gtrsim 0.1 \\text{ 或 } \\lambda_{\\text{dB}} = h/p \\gtrsim L',
      breaksWhen: '高速运动破坏伽利略速度叠加与绝对同时性，微观尺度下确定性轨道被波函数干涉摧毁，强场非瞬时相互作用破坏牛顿第三定律。',
      nextTheory: '狭义相对论动力学（rel-special）、分析力学（mec-lagrange）与量子力学（qm-wave）'
    },
    selfCheckPrompt: '自检：两带电粒子作非共线高速运动时，它们之间的洛伦兹磁力为何不满足牛顿第三定律？总动量守恒是否真的被打破了？（提示：考虑电磁场自身携带的动量 $\\varepsilon_0\\vec{E}\\times\\vec{B}$）'
  },

  'mec-osc': {
    tier: 'deep',
    domain: 'physics',
    essenceQuestion: '为什么从分子化学键、LC 电路到量子场激发，几乎一切稳定系统的微扰都共享谐振子与简正模这套语法？',
    symmetry: {
      groupOrPrinciple: '时间平移对称（无阻尼时）与同质耦合振子交换 $\\mathbb{Z}_2$ 对称',
      conservedQuantity: '各独立简正模能量 $E_\\alpha$（$\\gamma=0$）与模态宇称（对称/反对称本征态）',
      noetherLink: '无耗散时时间平移不变保证总机械能守恒；两相同振子置换对称强制本征向量分解为同相（$+1$）与反相（$-1$）正交简正模。'
    },
    actionOrLaw: {
      name: '耦合微振动二次型作用量与瑞利耗散函数',
      latex: 'S = \\int \\left(\\frac{1}{2}\\dot{\\vec{q}}^T \\mathbf{M}\\dot{\\vec{q}} - \\frac{1}{2}\\vec{q}^T \\mathbf{K}\\vec{q}\\right)dt, \\qquad \\mathcal{R} = \\frac{1}{2}\\dot{\\vec{q}}^T \\mathbf{C}\\dot{\\vec{q}}',
      variationalMeaning: '任意光滑势能在极小点展开至二阶即得正定二次型；实对称阵 $(\\mathbf{M},\\mathbf{K})$ 合同对角化将 $N$ 个耦合微分方程解耦为 $N$ 个独立谐振子。'
    },
    dimensions: {
      keyScales: [
        { symbol: '\\omega_0', meaning: '固有圆频率 $\\sqrt{k_0/m}$', typicalOrder: '机械摆 $1\\text{--}10\\,\\text{rad/s}$，分子振动 $10^{14}\\,\\text{rad/s}$' },
        { symbol: '\\tau_{\\text{decay}}', meaning: '振幅弛豫时间 $1/\\gamma$', typicalOrder: '高 $Q$ 谐振腔可达 $10^6 / \\omega_0$' },
        { symbol: '\\omega_{\\text{beat}}', meaning: '弱耦合拍频 $|\\omega_2 - \\omega_1| \\approx \\kappa \\omega_0$', typicalOrder: '远低于载波频率 $\\omega_0$' }
      ],
      dimensionlessGroups: [
        { name: '品质因数 $Q$', formula: 'Q = \\frac{\\omega_0}{2\\gamma} = \\frac{1}{2\\zeta}', physicalMeaning: '单周期储能与耗能比值；共振峰振幅放大 $Q$ 倍，相对带宽 $\\Delta\\omega/\\omega_0 = 1/Q$' },
        { name: '无量纲耦合比 $\\kappa$', formula: '\\kappa = \\frac{k_c}{k_0}', physicalMeaning: '决定简正频裂 $\\omega_2/\\omega_1 = \\sqrt{1+2\\kappa}$；$\\kappa\\ll 1$ 出现缓慢拍频，$\\kappa\\gtrsim 1$ 强耦合劈裂' }
      ]
    },
    limits: [
      { limitExpr: '\\zeta \\to 0 \\; (Q \\to \\infty)', recovers: '无阻尼共振奇点发散', explanation: '在 $\\omega_d = \\omega_0$ 处稳态振幅 $A\\propto 1/\\zeta\\to\\infty$，振幅随时间线性增长 $x(t)\\propto t\\sin(\\omega_0 t)$。' },
      { limitExpr: '\\kappa \\to 0', recovers: '两独立退耦简谐振子', explanation: '双共振峰简并重合（$\\omega_2\\to\\omega_1$），能量交换拍频趋零，两摆不再互通能量。' },
      { limitExpr: '\\omega_d \\ll \\omega_0', recovers: '准静态胡克响应 $x \\approx F_0 / k_0$', explanation: '惯性项与阻尼项均可忽略，位移与外力严格同相，相位滞后 $\\delta\\to 0$。' }
    ],
    failureBoundary: {
      criterion: 'x/L \\gtrsim 0.3 \\text{ 或 } \\hbar\\omega_0 \\gtrsim k_B T',
      breaksWhen: '大振幅下三次/四次非谐项引发倍频、跳频滞后甚至倍周期混沌；极低温下量子零点能 $\\frac{1}{2}\\hbar\\omega_0$ 与离散声子占据数取代经典连续振幅。',
      nextTheory: '非线性混沌动力学（mec-chaos）、量子谐振子（qm-wave）与晶格声子（cnd-phonon）'
    },
    selfCheckPrompt: '自检：当耦合比 $\\kappa = k_c/k_0$ 从 $0.05$ 增大到 $0.50$ 时，弱耦合线性近似 $\\Delta\\omega/\\omega_0 \\approx \\kappa$ 的误差为何迅速扩大？精确频裂公式是什么？（参考：$\\sqrt{1+2\\kappa}-1$ 展开为 $\\kappa - \\frac{1}{2}\\kappa^2 + \\cdots$）'
  },

  'mec-lagrange': {
    tier: 'deep',
    domain: 'physics',
    essenceQuestion: '为何自然界总能绕过繁琐的约束反力，用单一标量泛函的驻值条件统一表达力学、电磁与引力方程？',
    symmetry: {
      groupOrPrinciple: '任意单参数连续微分同胚对称群（时间平移、空间平移、旋转、内部规范相位）',
      conservedQuantity: '诺特荷 $Q = \\sum_i \\frac{\\partial L}{\\partial \\dot{q}_i}\\delta q_i - H\\,\\delta t$',
      noetherLink: '诺特第一定理指出：作用量在连续对称变换下不变（允许差一全时间导数 $dF/dt$）与存在严格守恒流是一一等价的。'
    },
    actionOrLaw: {
      name: '哈密顿最小作用量原理（欧拉-拉格朗日方程）',
      latex: '\\delta S[q] = \\delta \\int_{t_1}^{t_2} L(q,\\dot{q},t)\\,dt = 0 \\iff \\frac{d}{dt}\\frac{\\partial L}{\\partial \\dot{q}_i} - \\frac{\\partial L}{\\partial q_i} = 0',
      variationalMeaning: '物理轨迹不一定是作用量绝对最小，而是对固定端点虚位移的一阶变分驻值；在广义坐标下理想约束力虚功自动为零。'
    },
    dimensions: {
      keyScales: [
        { symbol: 'S', meaning: '作用量（能量×时间 = 动量×长度）', typicalOrder: '宏观摆约 $1\\,\\text{J}\\cdot\\text{s} \\sim 10^{34}\\,\\hbar$' },
        { symbol: '\\hbar', meaning: '约化普朗克常数（量子作用量单元）', typicalOrder: '$1.055\\times 10^{-34}\\,\\text{J}\\cdot\\text{s}$' }
      ],
      dimensionlessGroups: [
        { name: '半经典作用量比', formula: '\\frac{S}{\\hbar}', physicalMeaning: '$S/\\hbar \\gg 1$ 时费曼路径积分驻相点唯一胜出，严格涌现经典最小作用量原理' },
        { name: '最速降线几何跨度比', formula: '\\frac{X}{Y}', physicalMeaning: '决定摆线滚动角 $\\theta_f$；$X/Y > \\pi/2$ 时最速路径会先下探低于终点再回升' }
      ]
    },
    limits: [
      { limitExpr: 'S/\\hbar \\to \\infty', recovers: '经典确定性欧拉-拉格朗日轨迹', explanation: '邻近虚路径相位 $e^{iS/\\hbar}$ 剧烈振荡相消，仅 $\\delta S = 0$ 驻相管存活。' },
      { limitExpr: '\\partial L / \\partial q_k = 0', recovers: '循环坐标对应广义动量 $p_k$ 守恒', explanation: '欧拉-拉格朗日方程直接退化为 $dp_k/dt = 0$，无需显式解二阶方程。' },
      { limitExpr: 'v \\ll c', recovers: '牛顿拉氏量 $L = \\frac{1}{2}mv^2 - V$', explanation: '由相对论自由粒子作用量 $-mc^2\\sqrt{1-v^2/c^2}$ 展开至 $v^2/c^2$ 一阶并舍去常数 $-mc^2$。' }
    ],
    failureBoundary: {
      criterion: 'S \\sim \\hbar \\text{ 或 非完整耗散外力主导}',
      breaksWhen: '当特征作用量降至普朗克常数 $\\hbar$ 量级时，必须对所有路径相干求和；此外非保守摩擦耗散无法直接写入单一局域时间反演对称拉氏量。',
      nextTheory: '费曼路径积分量子化（prt-qft）与哈密顿辛几何（mec-chaos）'
    },
    selfCheckPrompt: '自检：光在折射率 $n(y)\\propto y^{-1/2}$ 介质中的费马最短时间原理，为何与重力场最速降线（摆线）满足完全相同的数学方程？（提示：斯涅尔定律 $\\sin\\theta / \\sqrt{y} = \\text{const}$ 即贝尔特拉米首次积分）'
  },

  'mec-chaos': {
    tier: 'lite',
    domain: 'physics',
    essenceQuestion: '一个完全确定、无任何随机噪声且严格保相空间体积的哈密顿系统，如何生出长期不可预测的混沌？',
    symmetry: {
      groupOrPrinciple: '辛几何正则变换群 $\\mathrm{Sp}(2N,\\mathbb{R})$（保辛二形式 $\\omega = \\sum dp_i\\wedge dq_i$）',
      conservedQuantity: '相空间刘维尔体积与庞加莱积分不变量；限制性三体中仅存雅可比积分 $C_J$',
      noetherLink: '一旦非可积微扰摧毁额外隐藏对称性（如开普勒龙格-楞次矢量），独立对合守恒量少于自由度 $N$，轨道逃离不变环面进入混沌海。'
    },
    actionOrLaw: {
      name: '哈密顿正则方程与刘维尔相流',
      latex: '\\dot{q}_i = \\frac{\\partial H}{\\partial p_i}, \\quad \\dot{p}_i = -\\frac{\\partial H}{\\partial q_i}, \\qquad \\nabla_{\\vec{Z}}\\cdot\\dot{\\vec{Z}} = 0',
      variationalMeaning: '由相空间作用量 $S = \\int (p\\dot{q} - H)\\,dt$ 独立变分 $(q,p)$ 导出，将演化几何化为保体积辛流。'
    },
    dimensions: {
      keyScales: [
        { symbol: '\\tau_L = \\lambda_{\\max}^{-1}', meaning: '李雅普诺夫可预测时间尺度', typicalOrder: '太阳系内行星轨道约 $5\\times 10^6\\,\\text{yr}$' },
        { symbol: 'r_H', meaning: '希尔球引力主导半径 $a(\\mu/3)^{1/3}$', typicalOrder: '日-地系约 $1.5\\times 10^6\\,\\text{km}$' }
      ],
      dimensionlessGroups: [
        { name: '质量比参数 $\\mu$', formula: '\\mu = \\frac{m_2}{m_1 + m_2}', physicalMeaning: '$\\mu < \\mu_R \\approx 0.03852$ 时拉格朗日三角点 $L_4, L_5$ 线性稳定' },
        { name: '无量纲李雅普诺夫指数', formula: '\\lambda_{\\max} T_{\\text{orb}}', physicalMeaning: '$\\lambda_{\\max} > 0$ 标志确定性混沌，每经 $\\ln 10/\\lambda_{\\max}$ 初始误差放大 10 倍' }
      ]
    },
    limits: [
      { limitExpr: '\\mu \\to 0', recovers: '完全可积二体开普勒问题', explanation: '微扰消失，龙格-楞次矢量恢复守恒，相空间全由嵌套 KAM 不变环面填满，李雅普诺夫指数归零。' },
      { limitExpr: 'e_{\\text{pert}} \\ll 1', recovers: 'KAM 定理（绝大多数无理频比环面幸存）', explanation: '弱非线性不会立刻导致遍历，而是形成正则岛与混沌海交错的混合相空间。' }
    ],
    failureBoundary: {
      criterion: 't \\gg \\tau_L \\ln(L/\\delta_0) \\text{ 或 存在耗散/量子效应}',
      breaksWhen: '超过可预测视界后任何有限精度初值都彻底丧失轨道预报能力；加入耗散时相空间体积指数收缩为奇异吸引子；量子化后离散能级间距排斥替代经典指数发散。',
      nextTheory: '非平衡统计与遍历假设（thm-noneq）及非线性孤子/自组织（ast-nonlinear）'
    },
    selfCheckPrompt: '自检：为何长周期天体轨道积分若采用四阶龙格-库塔（RK4）会出现能量单调漂移，而蛙跳法等辛积分器却能让能量误差永久有界？（提示：辛算法严格守恒一个影子哈密顿量）'
  },

  'mec-rigid': {
    tier: 'deep',
    domain: 'physics',
    essenceQuestion: '为什么三维刚体的角动量与瞬时角速度一般不共线，而绕中间惯量主轴旋转在失重空间里注定会周期性翻转？',
    symmetry: {
      groupOrPrinciple: '三维空间旋转群 $SO(3)$（无外力矩时）与对称陀螺绕体轴的 $SO(2)$ 轴对称',
      conservedQuantity: '空间系总角动量矢量 $\\vec{L}$、体轴系角动量模长 $|\\vec{L}|$ 与转动动能 $T = \\frac{1}{2}\\vec{\\omega}\\cdot\\vec{L}$',
      noetherLink: '空间各向同性保证空间系 $\\vec{L}$ 守恒；体轴系内由于参考系随刚体旋转，出现非惯性欧拉交叉项 $\\vec{\\omega}\\times\\vec{L}$ 驱动角速度矢量在两个守恒曲面的交线上滑行。'
    },
    actionOrLaw: {
      name: '无力矩欧拉刚体动力学方程',
      latex: '\\mathbf{I}\\dot{\\vec{\\omega}} + \\vec{\\omega} \\times (\\mathbf{I}\\vec{\\omega}) = \\vec{\\tau}, \\qquad I_1\\dot{\\omega}_1 = (I_2 - I_3)\\omega_2\\omega_3',
      variationalMeaning: '由 $SO(3)$ 群流形上的测地线作用量 $S = \\int \\frac{1}{2}\\langle\\vec{\\omega}, \\mathbf{I}\\vec{\\omega}\\rangle\\,dt$ 经欧拉-庞加莱约化直接导出。'
    },
    dimensions: {
      keyScales: [
        { symbol: 'I_k', meaning: '主转动惯量（量纲 $ML^2$）', typicalOrder: '实验室陀螺 $10^{-4}\\,\\text{kg}\\cdot\\text{m}^2$，地球 $8\\times 10^{37}\\,\\text{kg}\\cdot\\text{m}^2$' },
        { symbol: '\\Omega_p', meaning: '快陀螺稳态进动速率 $Mgl/(I_3\\omega_s)$', typicalOrder: '远低于自旋角速率 $\\omega_s$' }
      ],
      dimensionlessGroups: [
        { name: '惯量各向异性比', formula: '\\eta_I = \\frac{(I_2 - I_1)(I_3 - I_2)}{I_1 I_3}', physicalMeaning: '当 $I_1 < I_2 < I_3$ 时 $\\eta_I > 0$，绕中间轴微扰增长率 $\\lambda = \\omega_0\\sqrt{\\eta_I} > 0$ 引发贾尼别科夫翻转' },
        { name: '快陀螺比', formula: '\\chi = \\frac{I_3^2 \\omega_s^2}{4 I_1 M g l}', physicalMeaning: '$\\chi \\gg 1$ 为快陀螺稳态直立/进动区；$\\chi < 1$ 睡眠陀螺失稳倾倒' }
      ]
    },
    limits: [
      { limitExpr: 'I_1 = I_2 = I_3', recovers: '球对称刚体定轴匀速转动', explanation: '欧拉方程右侧惯量差全部为零，$\\dot{\\vec{\\omega}} = 0$，任何轴都稳定，贾尼别科夫翻转彻底消失。' },
      { limitExpr: '\\omega_s \\to \\infty \\; (\\chi \\gg 1)', recovers: '稳态进动公式 $\\Omega_p = Mgl/(I_3\\omega_s)$', explanation: '章动幅度按 $\\omega_s^{-2}$ 衰减，重力矩完全用于水平旋转角动量方向而不倾倒。' },
      { limitExpr: 'I_1 = I_2 \\neq I_3', recovers: '对称陀螺自由进动（钱德勒摆动）', explanation: '中间轴不再孤立，自旋轴以恒定圆锥角绕总角动量匀速规则进动，无 $180^\\circ$ 翻转。' }
    ],
    failureBoundary: {
      criterion: 'v_{\\text{rim}} \\sim c_s \\text{（弹性形变）或 } \\Delta T_{\\text{diss}} > 0 \\text{（内耗散）}',
      breaksWhen: '真实航天器并非绝对刚体：存在内部能量耗散但总角动量守恒时，系统会自动趋向同角动量下动能最小态 $T=L^2/(2I_{\\max})$，导致绕最小主轴旋转也长期失稳（探索者一号教训）。',
      nextTheory: '连续介质弹性力学与广义相对论参考系拖拽（rel-bh-thermo）'
    },
    selfCheckPrompt: '自检：失重空间站中旋转的 T 形扳手每隔几秒突然翻转 $180^\\circ$，在此过程中它的空间总角动量方向反转了吗？（参考：没有！反转的是刚体相对惯性空间的朝向，空间总角动量 $\\vec{L}$ 始终指着同一方向）'
  },

  // ==================== 2. 电磁场、光学与光子学 (5) ====================
  'em-fields': {
    tier: 'lite',
    domain: 'physics',
    essenceQuestion: '为何三维空间的平方反比库仑力恰好等价于局域散度方程，且静电场中为何绝不可能稳定悬浮一个带电粒子？',
    symmetry: {
      groupOrPrinciple: '三维旋转对称 $SO(3)$ 与静电势常数平移对称 $\\varphi \\to \\varphi + C$',
      conservedQuantity: '高斯闭合面电通量（拓扑荷 $Q_{\\text{enc}}/\\varepsilon_0$）与静电能守恒',
      noetherLink: '三维球面面积 $4\\pi r^2$ 与库仑场 $1/r^2$ 精确抵消，使闭合面通量仅取决于内部总电荷的拓扑计数，与曲面几何形变无关。'
    },
    actionOrLaw: {
      name: '静电场能量泛函极值与泊松方程',
      latex: 'U[\\varphi] = \\int \\left(\\frac{\\varepsilon_0}{2}|\\nabla\\varphi|^2 - \\rho\\varphi\\right)d^3r, \\qquad \\delta U = 0 \\iff \\nabla^2\\varphi = -\\frac{\\rho}{\\varepsilon_0}',
      variationalMeaning: '在给定边界电势条件下，真实静电场总是使总静电能泛函取极小值，直接导出唯一性定理与汤姆逊定理。'
    },
    dimensions: {
      keyScales: [
        { symbol: 'a_0', meaning: '原子静电尺度（玻尔半径）', typicalOrder: '$5.29\\times 10^{-11}\\,\\text{m}$' },
        { symbol: 'E_{\\text{bd}}', meaning: '干燥空气静电击穿场强', typicalOrder: '$3\\times 10^6\\,\\text{V/m}$' }
      ],
      dimensionlessGroups: [
        { name: '多极展开远场参数', formula: 'd/r', physicalMeaning: '$d/r \\ll 1$ 时电势按 $(d/r)^\\ell$ 逐阶收敛，单极 $1/r$、偶极 $1/r^2$、四极 $1/r^3$ 清晰分层' },
        { name: '马蒂厄稳定参数（保罗离子阱）', formula: 'q_M = \\frac{4 Q V_{\\text{rf}}}{m r_0^2 \\Omega^2}', physicalMeaning: '动态交变四极场绕开恩绍定理，在 $0 < q_M < 0.908$ 区间实现稳定离子囚禁' }
      ]
    },
    limits: [
      { limitExpr: 'r \\gg d', recovers: '点电荷单极或理想电偶极场', explanation: '高阶多极矩按 $(d/r)^\\ell$ 迅速衰减，宏观远场仅保留最低非零多极矩。' },
      { limitExpr: 'q_2/q_1 \\to -1', recovers: '电中性纯偶极子（$1/r^3$ 场强衰减）', explanation: '净单极矩 $Q=q_1+q_2=0$，所有电场线起于正荷止于负荷，远场闭合。' }
    ],
    failureBoundary: {
      criterion: '\\omega L / c \\gtrsim 0.1 \\text{ 或 } \\vec{v}\\neq 0',
      breaksWhen: '电荷加速或时变磁场介入时 $\\nabla\\times\\vec{E} = -\\partial_t\\vec{B}\\neq 0$，电场不再是纯梯度保守场，推迟效应与电磁辐射主导。',
      nextTheory: '完整麦克斯韦电动力学（em-maxwell）与相对论协变场张量（rel-tensor）'
    },
    selfCheckPrompt: '自检：由恩绍定理，无源静电场中 $\\nabla^2\\varphi = 0$，这意味着三个正交方向的二阶偏导数之和为零——为何这立刻排除了三维稳定势阱的存在？'
  },

  'em-maxwell': {
    tier: 'deep',
    domain: 'physics',
    essenceQuestion: '补上看似不起眼的位移电流一项后，麦克斯韦方程为何突然摆脱任何以太介质，预言了以恒定光速自持传播的电磁波？',
    symmetry: {
      groupOrPrinciple: '局域 $U(1)$ 规范对称性与四维时空洛伦兹对称群 $SO^+(1,3)$',
      conservedQuantity: '电荷守恒（$\\partial_\\mu J^\\mu = 0$）与电磁能动张量守恒（坡印廷定理）',
      noetherLink: '局域 $U(1)$ 相位不变性迫使电荷严格守恒，从而唯一锁死安培定律必须补充位移电流 $\\mu_0\\varepsilon_0\\partial_t\\vec{E}$ 才能自洽。'
    },
    actionOrLaw: {
      name: '麦克斯韦场作用量',
      latex: 'S[A_\\mu] = \\int d^4x\\left(-\\frac{1}{4\\mu_0}F_{\\mu\\nu}F^{\\mu\\nu} - A_\\mu J^\\mu\\right)',
      variationalMeaning: '对四维势 $\\delta A_\\mu$ 变分自动给出含位移电流的非齐次麦克斯韦方程；场强定义为外微分 $F=dA$ 自动满足齐次两式。'
    },
    dimensions: {
      keyScales: [
        { symbol: 'c', meaning: '真空电磁波特征速度 $(\\mu_0\\varepsilon_0)^{-1/2}$', typicalOrder: '$2.998\\times 10^8\\,\\text{m/s}$' },
        { symbol: 'Z_0', meaning: '真空波阻抗 $\\sqrt{\\mu_0/\\varepsilon_0} = |\\vec{E}|/|\\vec{H}|$', typicalOrder: '$376.73\\,\\Omega$' },
        { symbol: '\\delta_{\\text{skin}}', meaning: '良导体趋肤深度 $\\sqrt{2/(\\omega\\mu\\sigma)}$', typicalOrder: '铜在 $1\\,\\text{GHz}$ 约 $2.1\\,\\mu\\text{m}$' }
      ],
      dimensionlessGroups: [
        { name: '电尺寸 $kL$', formula: 'kL = \\frac{2\\pi L}{\\lambda}', physicalMeaning: '$kL\\ll 1$ 准静态电路；$kL\\sim 1$ 共振天线辐射；$kL\\gg 1$ 几何光学与相控阵波束成形' },
        { name: '相控阵栅瓣参数', formula: '\\frac{d}{\\lambda}', physicalMeaning: '$d/\\lambda \\le 1/2$ 保证全角度扫描无虚假栅瓣；$d/\\lambda > 1$ 必出现多主瓣混淆' }
      ]
    },
    limits: [
      { limitExpr: 'c \\to \\infty \\; (\\omega L / c \\ll 1)', recovers: '准静态库仑定律与毕奥-萨伐尔静磁定律', explanation: '位移电流与电磁推迟消失，场瞬时响应源分布，无自由辐射波。' },
      { limitExpr: 'r \\gg \\lambda', recovers: '远场横电磁球面波（$E \\propto 1/r$）', explanation: '近场静偶极 $1/r^3$ 与感应 $1/r^2$ 项衰减殆尽，仅辐射加速度项将净坡印廷能流送至无穷远。' },
      { limitExpr: '\\lambda / L \\to 0', recovers: '几何光学程函方程 $(\\nabla S)^2 = n^2$', explanation: '波动衍射效应趋零，能流沿满足费马原理的光线传播。' }
    ],
    failureBoundary: {
      criterion: '\\hbar\\omega \\gtrsim k_B T \\text{ 且光子数 } n \\sim 1\\text{，或 } E \\gtrsim E_S = \\frac{m_e^2 c^3}{e\\hbar} \\approx 1.3\\times 10^{18}\\,\\text{V/m}',
      breaksWhen: '单光子稀疏态下经典连续能流无法解释光电效应与散粒噪声；超过施温格临界场强时真空极化并自发产生正负电子对，破坏麦克斯韦线性叠加原理。',
      nextTheory: '四维规范场论（em-gauge）与量子电动力学 QED（prt-qft）'
    },
    selfCheckPrompt: '自检：若人为抹掉麦克斯韦方程中的位移电流项 $\\mu_0\\varepsilon_0\\partial\\vec{E}/\\partial t$，在无源真空中把 $\\nabla\\times\\vec{E}=-\\partial_t\\vec{B}$ 与 $\\nabla\\times\\vec{B}=0$ 联立会得到什么方程？波动性为何瞬间消失？'
  },

  'em-optics': {
    tier: 'lite',
    domain: 'physics',
    essenceQuestion: '相干光的复振幅叠加如何把亚质子量级的空间微移翻译成肉眼可见的宏观明暗条纹，而衍射又为何划下了光学成像的硬分辨率天花板？',
    symmetry: {
      groupOrPrinciple: '光路时间反演对称与空间平移不变性（对应空间频率傅里叶对偶）',
      conservedQuantity: '总光通量（无吸收分束器满足幺正性 $|r|^2+|t|^2=1$，明暗条纹仅重分配能量）',
      noetherLink: '亥姆霍兹方程线性叠加与幺正散射矩阵确保干涉相消处损失的能量必然精确转移至相长亮纹或反射端口。'
    },
    actionOrLaw: {
      name: '费马平稳光程原理与标量亥姆霍兹波动方程',
      latex: '\\delta \\int n(\\vec{r})\\,ds = 0, \\qquad (\\nabla^2 + k^2)U(\\vec{r}) = 0',
      variationalMeaning: '光波相干叠加的驻相条件导出几何光线费马原理；在孔径受限时保留完整基尔霍夫衍射积分。'
    },
    dimensions: {
      keyScales: [
        { symbol: '\\lambda', meaning: '可见光特征波长', typicalOrder: '$400\\text{--}700\\,\\text{nm}$' },
        { symbol: 'L_{\\text{coh}}', meaning: '纵向相干长度 $\\lambda^2 / \\Delta\\lambda$', typicalOrder: '稳频激光可达数公里，白光仅约 $1\\,\\mu\\text{m}$' }
      ],
      dimensionlessGroups: [
        { name: '菲涅耳数 $F$', formula: 'F = \\frac{a^2}{\\lambda z}', physicalMeaning: '$F \\gg 1$ 为近场菲涅耳衍射；$F \\ll 1$ 为远场夫琅禾费衍射（孔径二维傅里叶变换）' },
        { name: '法布里-珀罗精细度 $\\mathcal{F}$', formula: '\\mathcal{F} = \\frac{\\pi\\sqrt{R}}{1-R}', physicalMeaning: '表征光在谐振腔内的有效往返次数，LIGO 利用臂腔将 $4\\,\\text{km}$ 等效拉长数百倍' }
      ]
    },
    limits: [
      { limitExpr: '\\lambda / D \\to 0', recovers: '几何光学无衍射理想点像', explanation: '瑞利角分辨极限 $\\theta_{\\min} = 1.22\\lambda/D \\to 0$，艾里斑收缩为几何点。' },
      { limitExpr: '\\Delta L \\gg L_{\\text{coh}}', recovers: '非相干光强直接相加 $I = I_1 + I_2$', explanation: '随机相位平均使交叉干涉项 $2\\sqrt{I_1 I_2}\\langle\\cos\\Delta\\phi\\rangle \\to 0$，条纹彻底洗平。' }
    ],
    failureBoundary: {
      criterion: 'N_{\\text{photon}} \\sim 1 \\text{ 或 强场量子压缩极限}',
      breaksWhen: '引力波探测等极端精密测量遭遇光子散粒噪声（$\\propto 1/\\sqrt{N}$）与辐射压量子反作用噪声的标准量子极限（SQL）。',
      nextTheory: '激光腔光子学（em-laser）与量子力学波粒二象性（qm-wave）'
    },
    selfCheckPrompt: '自检：迈克尔逊干涉仪臂长缩短 $\\Delta L = \\lambda/4$ 时，为何输出端就能从最亮彻底变为最暗，而不是需要 $\\lambda/2$？（提示：光在干涉臂中往返一次，光程差为 $2\\Delta L$）'
  },

  'em-gauge': {
    tier: 'deep',
    domain: 'physics',
    essenceQuestion: '在磁场严格为零的空间里，电子为何仍能感知螺线管内部的磁通？规范对称性为何被誉为现代基本相互作用的造物主？',
    symmetry: {
      groupOrPrinciple: '局域阿贝尔 $U(1)$ 规范对称性 $\\psi(x)\\to e^{i\\frac{q}{\\hbar}\\chi(x)}\\psi(x)$',
      conservedQuantity: '局域电磁流守恒 $\\partial_\\mu J^\\mu = 0$ 与闭环威尔逊圈规范不变量 $\\exp(\\frac{iq}{\\hbar}\\oint A_\\mu dx^\\mu)$',
      noetherLink: '要求物质场波函数在时空各点独立旋转相位而拉氏量不变，必然唯一生成协变导数 $D_\\mu = \\partial_\\mu + i\\frac{q}{\\hbar}A_\\mu$ 及电磁相互作用。'
    },
    actionOrLaw: {
      name: '最小耦合规范场作用量与阿哈罗诺夫-玻姆拓扑相位',
      latex: 'D_\\mu = \\partial_\\mu + i\\frac{q}{\\hbar}A_\\mu, \\qquad [D_\\mu, D_\\nu] = i\\frac{q}{\\hbar}F_{\\mu\\nu}, \\qquad \\Delta\\phi_{\\text{AB}} = \\frac{q}{\\hbar}\\oint \\vec{A}\\cdot d\\vec{l} = \\frac{q\\Phi_B}{\\hbar}',
      variationalMeaning: '电磁势 $A_\\mu$ 是 $U(1)$ 主纤维丛上的联络，场强 $F_{\\mu\\nu}$ 是联络的曲率；非单连通区域中零曲率仍可拥有非平庸和乐相位。'
    },
    dimensions: {
      keyScales: [
        { symbol: '\\Phi_0', meaning: '磁通量子 $h/e$（超导对为 $h/(2e)$）', typicalOrder: '$h/e \\approx 4.136\\times 10^{-15}\\,\\text{Wb}$' },
        { symbol: '\\alpha', meaning: '精细结构常数 $e^2/(4\\pi\\varepsilon_0\\hbar c)$', typicalOrder: '$\\approx 1/137.036$' }
      ],
      dimensionlessGroups: [
        { name: '磁通量子数', formula: '\\frac{\\Phi_B}{\\Phi_0} = \\frac{e\\Phi_B}{h}', physicalMeaning: '每增加 1 个磁通量子 $h/e$，阿哈罗诺夫-玻姆干涉条纹精确平移整整 1 个周期' },
        { name: '绕行拓扑卷绕数 $W$', formula: 'W = \\frac{1}{2\\pi}\\oint \\nabla\\theta\\cdot d\\vec{l} \\in \\mathbb{Z}', physicalMeaning: '保证 AB 相位仅与路径是否包围磁通管有关，对路径局部形变免疫' }
      ]
    },
    limits: [
      { limitExpr: '\\hbar \\to 0', recovers: '经典洛伦兹力方程（仅依赖 $\\vec{E},\\vec{B}$）', explanation: '经典牛顿/拉格朗日粒子不发生跨路径相位干涉，管外 $\\vec{B}=0$ 处经典轨迹不受任何影响。' },
      { limitExpr: '\\Phi_B / \\Phi_0 \\in \\mathbb{Z}', recovers: '干涉图样完全复原（周期 $2\\pi$ 不可分辨）', explanation: '整数磁通量子给出 $\\Delta\\phi_{\\text{AB}} = 2\\pi n$，相移回到原点，展示规范相位的拓扑周期性。' }
    ],
    failureBoundary: {
      criterion: '非阿贝尔内部对称（SU(2), SU(3)）或强耦合引力曲率',
      breaksWhen: '阿贝尔 $U(1)$ 规范玻色子（光子）本身不带电荷无自相互作用；弱力与强力由非阿贝尔杨-米尔斯群主导，规范场自身带荷且具有非线性自耦合。',
      nextTheory: '标准模型非阿贝尔规范群（prt-sm）与凝聚态贝里曲率拓扑（cnd-topo）'
    },
    selfCheckPrompt: '自检：在 AB 实验中，若电子束只从螺线管一侧通过而不形成包围闭环，还能观测到 $\\vec{A}$ 导致的条纹移动吗？（提示：单连通区域中 $\\nabla\\times\\vec{A}=0$ 允许纯规范变换完全消去 $\\vec{A}$）'
  },

  'em-laser': {
    tier: 'lite',
    domain: 'physics',
    essenceQuestion: '热平衡下物质永远只会净吸收光，激光器如何靠粒子数反转与光学谐振腔让光子实现雪崩式同相克隆？',
    symmetry: {
      groupOrPrinciple: '光场相干态的 $U(1)$ 相位对称性自发破缺（跨过激射阈值后锁定单一宏观相干相位）',
      conservedQuantity: '受激辐射光子的频率、波矢、偏振与相位严格克隆守恒；非线性倍频满足能量 $\\omega_3=\\omega_1+\\omega_2$ 与动量相位匹配 $\\vec{k}_3=\\vec{k}_1+\\vec{k}_2$',
      noetherLink: '类比铁磁相变，激光阈值是从杂乱自发辐射无序态向宏观单模相干态跃迁的非平衡对称破缺相变。'
    },
    actionOrLaw: {
      name: '爱因斯坦速率方程与谐振腔阈值增益条件',
      latex: '\\frac{A_{21}}{B_{21}} = \\frac{8\\pi h\\nu^3}{c^3}, \\qquad g_{\\text{th}} = \\alpha_i + \\frac{1}{2L}\\ln\\!\\left(\\frac{1}{R_1 R_2}\\right)',
      variationalMeaning: '往返净增益恰好平衡镜面透射与腔内吸收损耗时形成稳态激射，增益钳制在阈值附近。'
    },
    dimensions: {
      keyScales: [
        { symbol: '\\Delta\\nu_{\\text{FSR}}', meaning: '纵模自由光谱范围 $c/(2nL)$', typicalOrder: '$L=0.3\\,\\text{m}$ 腔约 $500\\,\\text{MHz}$' },
        { symbol: 'L_c', meaning: '非线性倍频相干长度 $\\pi / |\\Delta k|$', typicalOrder: '未匹配晶体仅 $10\\,\\mu\\text{m}$' }
      ],
      dimensionlessGroups: [
        { name: '泵浦阈值比', formula: 'r_p = \\frac{R_p}{R_{\\text{th}}}', physicalMeaning: '$r_p < 1$ 仅有弱自发荧光；$r_p > 1$ 跃迁为受激辐射主导的强相干激光输出' },
        { name: '腔体精细度/往返损耗比', formula: '\\frac{2gL}{-\\ln(R_1 R_2)}', physicalMeaning: '大于 1 时腔内光子数呈雪崩倍增直至增益饱和' }
      ]
    },
    limits: [
      { limitExpr: 'R_p \\to 0 \\; (\\text{热平衡})', recovers: '玻尔兹曼分布 $N_2/N_1 = e^{-h\\nu/(k_BT)} < 1$ 与普朗克黑体谱', explanation: '无外部泵浦时绝不可能出现粒子数反转，介质只能净吸收光。' },
      { limitExpr: 'E \\ll E_{\\text{atom}}', recovers: '线性光学响应 $P = \\varepsilon_0\\chi^{(1)}E$', explanation: '高阶非线性极化 $\\chi^{(2)}E^2,\\chi^{(3)}E^3$ 可忽略，不同频率光波互不耦合。' }
    ],
    failureBoundary: {
      criterion: 'I \\gtrsim 10^{16}\\,\\text{W/cm}^2 \\text{ 或 单原子强耦合腔 QED}',
      breaksWhen: '超强飞秒激光电场媲美原子内库仑场时微扰极化率展开失效（触发隧穿电离与高次谐波）；微腔单光子强耦合区需用杰恩斯-卡明斯量子模型。',
      nextTheory: '量子光学与二能级布洛赫拉比操控（qm-spin）'
    },
    selfCheckPrompt: '自检：由爱因斯坦关系 $A_{21}/B_{21} \\propto \\nu^3$，为何制造短波长 X 射线激光器比红外/可见光激光器困难许多个数量级？'
  },

  // ==================== 3. 热力学与量子统计物理 (5) ====================
  'thm-laws': {
    tier: 'lite',
    domain: 'physics',
    essenceQuestion: '既然热和功都是能量，为何功可以 100% 变成热，而热却永远受限于卡诺效率上限无法全部变成功？',
    symmetry: {
      groupOrPrinciple: '宏观态函数全微分路径无关性与时间反演对称性的宏观破缺（热力学时间之箭）',
      conservedQuantity: '孤立系统总内能 $U$（第一定律）；可逆循环总熵变 $\\oint \\delta Q_{\\text{rev}}/T = 0$',
      noetherLink: '微观动力学方程时间反演对称，但海量自由度粗粒化后，高熵宏观态占据压倒性相空间体积，迫使孤立系统不可逆地单调增熵。'
    },
    actionOrLaw: {
      name: '热力学基本方程与自由能极小判据',
      latex: 'dU = T\\,dS - P\\,dV + \\mu\\,dN, \\qquad \\eta_{\\text{Carnot}} = 1 - \\frac{T_C}{T_H}',
      variationalMeaning: '孤立系平衡态使熵 $S$ 取极大；等温等容系使亥姆霍兹自由能 $F=U-TS$ 取极小；等温等压系使吉布斯自由能 $G$ 取极小。'
    },
    dimensions: {
      keyScales: [
        { symbol: 'k_B T', meaning: '室温特征热能尺度', typicalOrder: '$T=300\\,\\text{K}$ 时约 $0.0259\\,\\text{eV} \\approx 4.14\\times 10^{-21}\\,\\text{J}$' },
        { symbol: 'R', meaning: '摩尔气体常数 $N_A k_B$', typicalOrder: '$8.314\\,\\text{J/(mol}\\cdot\\text{K)}$' }
      ],
      dimensionlessGroups: [
        { name: '温比 $T_C/T_H$', formula: '\\tau = \\frac{T_C}{T_H}', physicalMeaning: '完全锁定任意可逆热机最高效率 $\\eta_{\\max} = 1 - \\tau$，与工质种类无关' },
        { name: '热力学效率比', formula: '\\frac{\\eta}{\\eta_{\\text{Carnot}}} \\le 1', physicalMeaning: '衡量实际热机偏离可逆极限的不可逆熵产程度' }
      ]
    },
    limits: [
      { limitExpr: 'T_C \\to T_H', recovers: '效率归零 $\\eta_{\\text{Carnot}} \\to 0$', explanation: '无温差则无法自发从单一热源吸热做功（开尔文表述）。' },
      { limitExpr: 'T_C \\to 0', recovers: '第三定律禁止有限步抵达绝对零度', explanation: '虽然形式上 $\\eta\\to 1$，但能斯特热定理确保绝对零度不可达，故 100% 热功转换永不可实现。' }
    ],
    failureBoundary: {
      criterion: 'N \\lesssim 10^3 \\text{（小系统涨落）或 远离局域热平衡}',
      breaksWhen: '在纳米分子马达或单胶体粒子尺度，热涨落可在瞬时出现“负熵产”轨迹，传统确定性第二定律需升级为涨落定理。',
      nextTheory: '玻尔兹曼统计力学（thm-boltzmann）与非平衡涨落耗散（thm-noneq）'
    },
    selfCheckPrompt: '自检：卡诺循环在 $T$-$S$ 图上呈现一个完美的矩形，请由此直接一眼读出为何所有工作在 $T_H$ 与 $T_C$ 之间的可逆热机效率必然等于 $1 - T_C/T_H$？'
  },

  'thm-boltzmann': {
    tier: 'deep',
    domain: 'physics',
    essenceQuestion: '宏观不可逆的熵与温度究竟从何而来？为什么一个配分函数求导就能掏出整套热力学状态方程？',
    symmetry: {
      groupOrPrinciple: '等概率先验原理（孤立能量壳上所有微观态平权）与微观粒子置换不变性',
      conservedQuantity: '系综总概率归一化 $\\sum_i p_i = 1$ 与正则系综平均能量 $\\langle E\\rangle = -\\partial_\\beta \\ln Z$',
      noetherLink: '刘维尔定理保证了哈密顿演化保持微观相空间测度不变，这是微正则等概率假设在动力学上的立足根基。'
    },
    actionOrLaw: {
      name: '最大熵变分原理与正则配分函数',
      latex: 'S = -k_B \\sum_i p_i \\ln p_i, \\qquad Z(\\beta) = \\sum_i e^{-\\beta E_i}, \\qquad F = -k_B T \\ln Z',
      variationalMeaning: '在平均能量 $\\langle E\\rangle$ 固定约束下极最大化香农-吉布斯熵，通过拉格朗日乘子 $\\beta = (k_BT)^{-1}$ 唯一导出玻尔兹曼分布。'
    },
    dimensions: {
      keyScales: [
        { symbol: 'v_{\\text{rms}}', meaning: '气体分子方均根速率 $\\sqrt{3k_BT/m}$', typicalOrder: '室温氮气约 $517\\,\\text{m/s}$' },
        { symbol: '\\lambda_{\\text{th}}', meaning: '热德布罗意波长 $h/\\sqrt{2\\pi m k_B T}$', typicalOrder: '室温氮气约 $1.9\\times 10^{-11}\\,\\text{m}$' }
      ],
      dimensionlessGroups: [
        { name: '能量-热能比', formula: '\\beta E = \\frac{E}{k_B T}', physicalMeaning: '控制量子态/激发态的玻尔兹曼权重：$E \\gg k_BT$ 时自由度冻结' },
        { name: '相空间简并度参数', formula: 'n \\lambda_{\\text{th}}^3', physicalMeaning: '$n\\lambda_{\\text{th}}^3 \\ll 1$ 时经典麦克斯韦-玻尔兹曼统计成立；$\\gtrsim 1$ 必须启用量子统计' }
      ]
    },
    limits: [
      { limitExpr: 'N \\to \\infty \\; (\\text{热力学极限})', recovers: '相对涨落 $\\Delta E / E \\propto N^{-1/2} \\to 0$', explanation: '微正则、正则与巨正则系综严格等价，宏观可观测量高度尖锐确定。' },
      { limitExpr: 'k_B T \\gg \\hbar\\omega', recovers: '经典能量均分定理（每二次型自由度 $\\frac{1}{2}k_BT$）', explanation: '离散能级求和过渡为连续相空间高斯积分。' }
    ],
    failureBoundary: {
      criterion: 'n \\lambda_{\\text{th}}^3 \\gtrsim 1 \\text{ 或长程引力/强关联系统}',
      breaksWhen: '低温高密度下波包交叠触发泡利排斥或玻色凝聚，且吉布斯佯谬揭示必须计入全同粒子不可分辨因子 $1/N!$；长程引力系统比热为负，正则与微正则系综不等价。',
      nextTheory: '量子统计与玻色-爱因斯坦凝聚（thm-qstat）及相变理论（thm-phase）'
    },
    selfCheckPrompt: '自检：在相同温度 $T$ 下，把气体从氦气（$M=4\\,\\text{g/mol}$）换成二氧化碳（$M=44\\,\\text{g/mol}$），麦克斯韦分布的最概然速率 $v_p$ 如何按质量标度变化？（参考：$v_p\\propto M^{-1/2}$，约缩小 $\\sqrt{11}\\approx 3.3$ 倍）'
  },

  'thm-phase': {
    tier: 'deep',
    domain: 'physics',
    essenceQuestion: '微观哈密顿量光滑解析且具备完美的上下翻转对称，宏观物质为何会在某个精确临界温度 $T_c$ 突然折断对称、涌现相变与普适临界指数？',
    symmetry: {
      groupOrPrinciple: '零外场 $h=0$ 的全局 $\\mathbb{Z}_2$ 自旋翻转对称（$s_i \\to -s_i$）',
      conservedQuantity: '高温对称相 $\\langle m\\rangle = 0$；$T < T_c$ 发生自发对称破缺，系统落入 $+m_0$ 或 $-m_0$ 简并基态',
      noetherLink: '离散 $\\mathbb{Z}_2$ 破缺产生畴壁拓扑缺陷；连续对称群破缺（如 $O(3)$ 海森堡磁体）则必涌现无能隙戈德斯通玻色子（自旋波）。'
    },
    actionOrLaw: {
      name: '朗道-金兹堡自由能泛函与二维伊辛模型',
      latex: '\\mathcal{F}[m] = \\int d^d x\\left[\\frac{c}{2}(\\nabla m)^2 + a(T-T_c)m^2 + b m^4 - h m\\right]',
      variationalMeaning: '对称性直接裁决自由能只能含偶次幂项（$h=0$）；仅凭二次项系数过零变号即可统一解释磁铁、液气临界点与超导相变。'
    },
    dimensions: {
      keyScales: [
        { symbol: 'T_c', meaning: '临界居里温度（2D 正方伊辛精确解 $2J/(k_B\\ln(1+\\sqrt{2}))$）', typicalOrder: '$2.269\\,J/k_B$' },
        { symbol: '\\xi', meaning: '自旋关联长度 $a_0 |t|^{-\\nu}$', typicalOrder: '在 $T\\to T_c$ 时发散至宏观系统尺寸 $L$' }
      ],
      dimensionlessGroups: [
        { name: '约化温度 $t$', formula: 't = \\frac{T - T_c}{T_c}', physicalMeaning: '临界区物理量全呈幂律标度：$m\\propto (-t)^\\beta$，$\\chi\\propto |t|^{-\\gamma}$，$\\xi\\propto |t|^{-\\nu}$' },
        { name: '金兹堡判据数 $\\mathrm{Gi}$', formula: '\\mathrm{Gi} \\sim \\left(\\frac{a_0}{\\xi_0}\\right)^{\\frac{2d}{4-d}}', physicalMeaning: '当 $|t| < \\mathrm{Gi}$ 时空间涨落压垮平均场论，必须引入重整化群计算真实临界指数' }
      ]
    },
    limits: [
      { limitExpr: 'T \\gg T_c', recovers: '顺磁无序相与居里-外斯磁化率 $\\chi \\propto (T-T_c)^{-1}$', explanation: '熵项 $-TS$ 压倒交换相互作用 $J$，自旋随机取向，关联长度趋近晶格常数。' },
      { limitExpr: 'd \\ge 4 \\; (\\text{上临界维数})', recovers: '朗道平均场指数严格精确（$\\beta=1/2, \\gamma=1, \\nu=1/2$）', explanation: '高维空间每个自旋邻居极多，相对涨落趋于零。' },
      { limitExpr: 'd = 1 \\; (\\text{一维短程伊辛})', recovers: '任何 $T > 0$ 均无相变（$T_c = 0$）', explanation: '制造一个畴壁仅耗有限能量 $2J$，却带来 $k_B T \\ln N$ 的熵增益，热涨落必然撕碎长程序。' }
    ],
    failureBoundary: {
      criterion: '|t| < \\mathrm{Gi} \\text{（} d < 4 \\text{ 临界区）或 } T \\to 0 \\text{ 量子涨落主导}',
      breaksWhen: '2D 伊辛真实指数 $\\beta=1/8$ 与朗道平均场 $\\beta=1/2$ 严重偏离；绝对零度下可通过外场/压力驱动量子相变，此时量子纠缠涨落替代热涨落。',
      nextTheory: '重整化群流（prt-qcd-rg）与强关联莫特自旋物理（cnd-mott-spin）'
    },
    selfCheckPrompt: '自检：2D 伊辛模型在 $T_c$ 处关联长度 $\\xi\\to\\infty$，这意味着物理图像在不同放大倍数下看起来完全统计自相似——这与“普适性”（磁铁和沸水临界指数相同）有何本质联系？'
  },

  'thm-noneq': {
    tier: 'deep',
    domain: 'physics',
    essenceQuestion: '微观分子的随机碰撞为何一面锁死了布朗运动的涨落与耗散比例，另一面又用同一把平均自由程尺子同时锻造出傅里叶导热、菲克扩散与牛顿黏性三大连续介质工程定律？',
    symmetry: {
      groupOrPrinciple: '微观碰撞时间反演对称、细致平衡条件与碰撞局域守恒不变量（质量、动量、能量）',
      conservedQuantity: '涨落-耗散比例不变量 $D\\gamma = k_B T$、昂萨格交叉输运对称性 $L_{ij}=L_{ji}$ 与宏观质量/动量/热流连续性守恒',
      noetherLink: '微观动力学时间可逆，但玻尔兹曼 $H$ 定理的分子混沌粗粒化锁死宏观熵增箭头；局域碰撞守恒量决定了慢变流体力学模式，并把热涨落与宏观导热/黏性/扩散耗散绑定为一体两面。'
    },
    actionOrLaw: {
      name: '玻尔兹曼 RTA 输运方程、三大连续介质本构律与朗之万涨落-耗散关系',
      latex: '\\frac{\\partial f}{\\partial t} + \\vec{v}\\cdot\\nabla f + \\frac{\\vec{F}}{m}\\cdot\\nabla_v f = -\\frac{f-f_0}{\\tau} \\implies \\vec{q}=-k\\nabla T,\\; \\vec{J}=-D\\nabla n,\\; \\tau_{xy}=\\mu\\partial_y u_x, \\quad D,\\nu,\\alpha\\sim\\frac{1}{3}v_{\\text{th}}\\ell',
      variationalMeaning: '朗之万/福克-普朗克方程导出单粒子爱因斯坦关系 $D=k_BT/\\gamma$；玻尔兹曼方程一阶查普曼-恩斯科格展开则将统一平均自由程 $\\ell=v_{\\text{th}}\\tau$ 翻译为热量、质量与动量三大宏观扩散率，奠定传热与流体工程的微观基石。'
    },
    dimensions: {
      keyScales: [
        { symbol: '\\ell = v_{\\text{th}}\\tau', meaning: '微观分子/声子碰撞平均自由程', typicalOrder: '标准空气约 $68\\,\\text{nm}$；室温硅声子约 $40\\text{--}300\\,\\text{nm}$' },
        { symbol: '\\tau_v = m/\\gamma', meaning: '布朗粒子动量弛豫时间（弹道→扩散跨界点）', typicalOrder: '水中 $1\\,\\mu\\text{m}$ 胶体球约 $10^{-7}\\,\\text{s}$' },
        { symbol: 'D,\\,\\nu,\\,\\alpha', meaning: '三大统一输运扩散率标度 $\\sim \\frac{1}{3}v_{\\text{th}}\\ell$', typicalOrder: '室温空气 $\\nu\\approx 1.5\\times 10^{-5}\\,\\text{m}^2/\\text{s}$，$\\alpha\\approx 2.1\\times 10^{-5}\\,\\text{m}^2/\\text{s}$' }
      ],
      dimensionlessGroups: [
        { name: '克努森数 $\\mathrm{Kn}$', formula: '\\mathrm{Kn} = \\frac{\\ell}{L}', physicalMeaning: '连续介质假设生死线：$\\mathrm{Kn}<0.01$ 连续流成立；$0.01\\text{--}0.1$ 壁面滑移；$\\mathrm{Kn}\\gtrsim 0.1$ 傅里叶/牛顿局域本构失效' },
        { name: '普朗特数 $\\mathrm{Pr}$ 与施密特数 $\\mathrm{Sc}$', formula: '\\mathrm{Pr} = \\frac{\\nu}{\\alpha}, \\qquad \\mathrm{Sc} = \\frac{\\nu}{D}', physicalMeaning: '衡量动量、热量与质量扩散速率比；稀薄气体因同源 $\\frac{1}{3}v_{\\text{th}}\\ell$ 标度自然满足 $\\mathrm{Pr},\\mathrm{Sc}\\sim O(1)$，而液冷工质则分化显著' },
        { name: '佩克莱数 $\\mathrm{Pe}$ 与时间尺度比 $t/\\tau_v$', formula: '\\mathrm{Pe} = \\frac{v L}{\\alpha}, \\qquad \\frac{t}{\\tau_v} = \\frac{\\gamma t}{m}', physicalMeaning: '$\\mathrm{Pe}\\gg 1$ 表示强制对流压倒导热扩散（芯片液冷核心机制）；$t\\gg\\tau_v$ 布朗粒子进入爱因斯坦线性扩散区' }
      ]
    },
    limits: [
      { limitExpr: '\\mathrm{Kn} = \\ell/L \\to 0', recovers: '连续介质纳维-斯托克斯与傅里叶/菲克线性本构方程', explanation: '分子碰撞远快于宏观演化，分布函数紧贴局域麦克斯韦平衡，微观细节浓缩为 $(k, D, \\mu)$ 三个宏观物性系数。' },
      { limitExpr: 't \\ll m/\\gamma \\text{ vs } t \\gg m/\\gamma', recovers: '自由弹道 $\\langle x^2\\rangle=(k_BT/m)t^2$ 过渡为正常扩散 $\\langle x^2\\rangle=2Dt$', explanation: '短于动量弛豫时间粒子记住初速方向；过阻尼长时极限下惯性消失，爱因斯坦关系 $D=k_BT/\\gamma$ 精确主导。' },
      { limitExpr: 'n\\sigma_c^3 \\ll 1 \\; (\\text{稀薄理想气体})', recovers: '麦克斯韦反直觉律：黏度 $\\mu$ 与热导率 $k$ 与压强无关', explanation: '压强加倍使密度 $n$ 加倍、却同时把平均自由程 $\\ell\\propto 1/n$ 减半，乘积 $n\\ell$ 精准抵消（直至 $\\mathrm{Kn}\\gtrsim 0.1$ 失效）。' }
    ],
    failureBoundary: {
      criterion: '\\mathrm{Kn} = \\ell/L \\gtrsim 0.1 \\text{（连续介质失效边界）或 强非平衡驱动 / 玻璃态非遍历}',
      breaksWhen: '当特征几何尺缩至微纳米通道、芯片热点声子平均自由程或高空稀薄大气（$\\mathrm{Kn}\\gtrsim 0.1$）时，傅里叶导热与牛顿黏性局部梯度本构崩塌，必须转向玻尔兹曼动理学或 DSMC 模拟；远离线性响应区时细致平衡破缺，需升级至雅辛斯基/克鲁克斯涨落定理。',
      nextTheory: '连续介质流体与湍流（ast-fluid）及非线性反应扩散自组织（ast-nonlinear）'
    },
    selfCheckPrompt: '自检：（1）按统一分子动理论标度 $\\mu\\sim\\frac{1}{3}\\rho v_{\\text{th}}\\ell$，把容器内空气压强抽掉一半（恒温）时，气体动力黏度 $\\mu$ 与热导率 $k$ 为何几乎不变？抽真空到什么克努森数 $\\mathrm{Kn}$ 判据时这一结论会突然失效？（2）若液体阻尼 $\\gamma$ 增大 2 倍而温度不变，扩散系数 $D=k_BT/\\gamma$ 为何反减一半？'
  },

  'thm-qstat': {
    tier: 'deep',
    domain: 'physics',
    essenceQuestion: '仅仅因为全同微观粒子交换波函数时多了个 $+1$ 或 $-1$ 符号，为何竟分化出恒星简并防坍缩（费米海）与宏观量子相干凝聚（BEC）两个截然相反的世界？',
    symmetry: {
      groupOrPrinciple: '全同粒子置换对称群 $S_N$（玻色子完全对称 $+1$，费米子完全反对称 $-1$）',
      conservedQuantity: '量子态粒子数占据规律与泡利不相容原理（费米子单态 $n_k \\in \\{0,1\\}$）',
      noetherLink: '自旋-统计定理把三维空间旋转双覆盖群 $SU(2)$ 的半整数/整数自旋与置换反对称/对称不可分割地绑在一起。'
    },
    actionOrLaw: {
      name: '量子巨配分函数与三大分布律',
      latex: '\\langle n_\\varepsilon \\rangle = \\frac{1}{e^{\\beta(\\varepsilon - \\mu)} \\pm 1}, \\qquad u(\\nu,T) = \\frac{8\\pi h\\nu^3}{c^3}\\frac{1}{e^{h\\nu/(k_BT)} - 1}',
      variationalMeaning: '对全同粒子 Fock 空间作最大熵变分：取 $+$ 为费米-狄拉克分布，取 $-$ 为玻色-爱因斯坦分布（光子化学势 $\\mu=0$ 得普朗克黑体谱）。'
    },
    dimensions: {
      keyScales: [
        { symbol: 'T_F', meaning: '费米温度 $E_F / k_B$', typicalOrder: '典型金属自由电子约 $5\\times 10^4\\,\\text{K}$，白矮星约 $10^9\\,\\text{K}$' },
        { symbol: 'T_c^{\\text{BEC}}', meaning: '三维理想玻色凝聚临界温度 $\\frac{2\\pi\\hbar^2}{m k_B}(n/2.612)^{2/3}$', typicalOrder: '冷原子气体约 $100\\,\\text{nK}$' }
      ],
      dimensionlessGroups: [
        { name: '简并度参数 $n\\lambda_{\\text{th}}^3$', formula: 'n\\lambda_{\\text{th}}^3 = n\\left(\\frac{h^2}{2\\pi m k_B T}\\right)^{3/2}', physicalMeaning: '当 $n\\lambda_{\\text{th}}^3 = \\zeta(3/2) \\approx 2.612$ 时理想玻色气体发生宏观基态凝聚' },
        { name: '光子约化频温比', formula: 'x = \\frac{h\\nu}{k_B T}', physicalMeaning: '$x\\ll 1$ 退化为瑞利-金斯经典波；$x\\gg 1$ 呈维恩指数截断，彻底消除紫外灾难' }
      ]
    },
    limits: [
      { limitExpr: 'n\\lambda_{\\text{th}}^3 \\ll 1 \\; (e^{-\\beta\\mu}\\gg 1)', recovers: '经典麦克斯韦-玻尔兹曼分布 $e^{-\\beta(\\varepsilon-\\mu)}$', explanation: '态密度远超粒子数，两个粒子碰巧挤进同一量子态的概率趋零，交换统计效应消失。' },
      { limitExpr: 'h\\nu \\ll k_B T', recovers: '经典瑞利-金斯公式 $u(\\nu) \\approx \\frac{8\\pi\\nu^2}{c^3}k_B T$', explanation: '每个电磁模分得经典均分能量 $k_B T$；高频 $h\\nu \\gg k_BT$ 时量子化冻结激发避免积分发散。' },
      { limitExpr: 'T \\to 0', recovers: '费米阶跃海（简并压不为零）与玻色 100% 基态凝聚', explanation: '即便在绝对零度，金属电子仍具极高费米动能，而玻色原子全部塌缩入单一宏观波函数。' }
    ],
    failureBoundary: {
      criterion: '强粒子间相互作用（如液氦-4、莫特绝缘体）或极端相对论能标 $k_BT \\gtrsim m_ec^2$',
      breaksWhen: '强排斥相互作用使冷原子凝聚分数远低于 100%（需格罗斯-皮塔耶夫斯基方程与博戈留波夫准粒子）；极端高温下正负电子对热产生改变粒子数守恒。',
      nextTheory: 'BCS 超导凝聚（cnd-super）与恒星电子简并压（ast-stellar）'
    },
    selfCheckPrompt: '自检：为何室温 $300\\,\\text{K}$ 下铜块里的传导电子几乎不贡献经典比热 $\\frac{3}{2}Nk_B$？（提示：算一算 $T / T_F \\sim 300 / 80000 \\approx 0.004$，只有费米面附近极薄壳层内的电子能被热激发）'
  },

  // ==================== 4. 相对论与弯曲时空 (5) ====================
  'rel-special': {
    tier: 'deep',
    domain: 'physics',
    essenceQuestion: '为什么真空光速不变这一条看似简单的实验事实，就足以迫使时间与空间融合成闵可夫斯基四维几何，并让静止质量本身等价于巨大能量？',
    symmetry: {
      groupOrPrinciple: '庞加莱群 $\\mathrm{ISO}^+(1,3)$（四维时空平移 + 洛伦兹双曲旋转 $SO^+(1,3)$）',
      conservedQuantity: '时空间隔 $ds^2 = c^2dt^2 - d\\vec{r}^2$、固有时 $\\tau$ 与四维动量模方 $p_\\mu p^\\mu = m^2 c^2$',
      noetherLink: '四维时空平移不变性将能量与三维动量统一为四维动量矢量 $p^\\mu = (E/c, \\vec{p})$；洛伦兹不变性保住光锥因果结构对所有惯性观察者绝对一致。'
    },
    actionOrLaw: {
      name: '相对论自由粒子固有时间作用量',
      latex: 'S = -m c^2 \\int d\\tau = -m c^2 \\int \\sqrt{1 - \\frac{v^2}{c^2}}\\,dt, \\qquad E^2 = (pc)^2 + (mc^2)^2',
      variationalMeaning: '自由粒子的惯性直线世界线使经历的固有时 $\\tau$ 取极大值——这正是双生子佯谬中留守地球者比折返宇航员更年长的几何根源！'
    },
    dimensions: {
      keyScales: [
        { symbol: 'c', meaning: '因果传播最高速度', typicalOrder: '$2.99792458\\times 10^8\\,\\text{m/s}$' },
        { symbol: 'm_e c^2', meaning: '电子静能特征能标', typicalOrder: '$0.511\\,\\text{MeV}$' },
        { symbol: 'm_p c^2', meaning: '质子静能特征能标', typicalOrder: '$0.938\\,\\text{GeV}$' }
      ],
      dimensionlessGroups: [
        { name: '相对速度 $\\beta$', formula: '\\beta = \\frac{v}{c}', physicalMeaning: '洛伦兹变换唯一控制参数；快度 $\\phi = \\operatorname{artanh}\\beta$ 满足线性叠加' },
        { name: '洛伦兹因子 $\\gamma$', formula: '\\gamma = \\frac{1}{\\sqrt{1-\\beta^2}}', physicalMeaning: '时间膨胀 $\\Delta t = \\gamma\\Delta\\tau$、长度收缩 $L = L_0/\\gamma$、总能 $E = \\gamma mc^2$' }
      ]
    },
    limits: [
      { limitExpr: 'v/c \\to 0 \\; (c \\to \\infty)', recovers: '伽利略变换、绝对同时性与牛顿动能 $\\frac{1}{2}mv^2$', explanation: '光锥压平为水平等时面，$\\gamma \\approx 1 + \\frac{1}{2}\\beta^2$，$E - mc^2 \\to \\frac{1}{2}mv^2$。' },
      { limitExpr: 'm \\to 0 \\; (\\text{或 } E \\gg mc^2)', recovers: '超相对论线性色散 $E = pc$', explanation: '无质量粒子（光子、胶子）必然严格沿光锥 $v = c$ 运动，固有时恒为零。' }
    ],
    failureBoundary: {
      criterion: '\\Phi_{\\text{grav}}/c^2 = GM/(rc^2) \\gtrsim 10^{-6} \\text{ 或高能多粒子产生}',
      breaksWhen: '存在强引力场或全局非惯性加速时空时，平直闵可夫斯基度规 $\\eta_{\\mu\\nu}$ 必须推广为动力学弯曲度规 $g_{\\mu\\nu}(x)$；单粒子相对论量子方程在 $E > 2mc^2$ 时必须升级为量子场论。',
      nextTheory: '四维协变张量（rel-tensor）与广义相对论（rel-gr）'
    },
    selfCheckPrompt: '自检：高速宇宙射线在高层大气产生的 $\\mu$ 子静止寿命仅 $2.2\\,\\mu\\text{s}$（乘光速仅 $660\\,\\text{m}$），为何大量 $\\mu$ 子能穿越 $15\\,\\text{km}$ 大气抵达海平面？请分别从地面系（时间膨胀）与 $\\mu$ 子系（长度收缩）解释为何两者预言完全一致。'
  },

  'rel-tensor': {
    tier: 'lite',
    domain: 'physics',
    essenceQuestion: '电场与磁场在不同速度的观察者眼中为何会互相转化？如何把麦克斯韦四方程压缩成一行显式洛伦兹协变的几何公式？',
    symmetry: {
      groupOrPrinciple: '洛伦兹群 $SO^+(1,3)$ 与张量指标缩并协变性',
      conservedQuantity: '两大电磁洛伦兹不变量 $\\frac{1}{2}F_{\\mu\\nu}F^{\\mu\\nu} = B^2 - E^2/c^2$ 与 $\\vec{E}\\cdot\\vec{B}$，以及能动张量守恒 $\\partial_\\mu T^{\\mu\\nu} = 0$',
      noetherLink: '电场和磁场并非各自独立的矢量，而是同一个反对称二阶场强张量 $F^{\\mu\\nu}$ 在不同惯性切片上的投影分量。'
    },
    actionOrLaw: {
      name: '协变麦克斯韦方程与电磁能动张量',
      latex: '\\partial_\\mu F^{\\mu\\nu} = \\mu_0 J^\\nu, \\qquad T^{\\mu\\nu} = \\frac{1}{\\mu_0}\\left(F^{\\mu\\alpha}F^\\nu{}_\\alpha - \\frac{1}{4}\\eta^{\\mu\\nu}F_{\\alpha\\beta}F^{\\alpha\\beta}\\right)',
      variationalMeaning: '物理定律写成张量等式后，只要在一个惯性系成立，就自动在一切惯性系成立，彻底消除坐标系依赖。'
    },
    dimensions: {
      keyScales: [
        { symbol: 'E/c \\text{ vs } B', meaning: '统一量纲的电磁场张量分量', typicalOrder: '$1\\,\\text{T}$ 磁场在相对论中对应 $3\\times 10^8\\,\\text{V/m}$ 电场' },
        { symbol: 'T^{00}', meaning: '电磁场能量密度 $\\frac{1}{2}(\\varepsilon_0 E^2 + B^2/\\mu_0)$', typicalOrder: '$\\text{J/m}^3$（与麦克斯韦辐射压同量纲）' }
      ],
      dimensionlessGroups: [
        { name: '场强比不变量', formula: '\\frac{E^2 - c^2 B^2}{E^2 + c^2 B^2}', physicalMeaning: '为正表示纯电主导（存在参考系使 $\\vec{B}\'=0$）；为负表示纯磁主导；平面电磁波恒为 $0$' }
      ]
    },
    limits: [
      { limitExpr: '\\beta \\ll 1', recovers: '经典动生电动势 $\\vec{E}\' \\approx \\vec{E} + \\vec{v}\\times\\vec{B}$', explanation: '洛伦兹变换展开至一阶，揭示磁力本质上就是运动参考系中的相对论静电力。' },
      { limitExpr: '\\vec{E}\\perp\\vec{B} \\text{ 且 } E=cB', recovers: '真空光波两大不变量同时为零', explanation: '任何惯性系观测平面电磁波都既保持正交又保持 $E\'=cB\'$，永不可能把光波变换成纯静电场。' }
    ],
    failureBoundary: {
      criterion: '弯曲时空引力场（需将 $\\partial_\\mu \\to \\nabla_\\mu$ 协变导数）',
      breaksWhen: '在非惯性系或弯曲时空中普通偏导破坏张量协变性，必须引入克里斯托费尔联络，且电磁能动张量 $T^{\\mu\\nu}$ 本身成为引力曲率之源。',
      nextTheory: '广义相对论爱因斯坦场方程（rel-gr）与规范场论（em-gauge）'
    },
    selfCheckPrompt: '自检：若实验室中存在纯静磁场 $\\vec{B}\\neq 0, \\vec{E}=0$，能否找到某个惯性参考系让磁场完全消失变成纯静电场？（提示：检查洛伦兹不变量 $B^2 - E^2/c^2$ 的符号）'
  },

  'rel-gr': {
    tier: 'deep',
    domain: 'physics',
    essenceQuestion: '为什么一切物体无论轻重在引力场中都以完全相同的加速度下落？引力为何不是普通意义上的“力”，而是时空的黎曼曲率？',
    symmetry: {
      groupOrPrinciple: '四维微分同胚不变性（广义协变性）+ 史瓦西时空静态球对称 Killing 矢量 $(\\partial_t, \\partial_\\phi)$',
      conservedQuantity: '局域能动张量协变守恒 $\\nabla_\\mu T^{\\mu\\nu} = 0$；测地线比能量 $\\tilde{E}$ 与比角动量 $\\tilde{L}$',
      noetherLink: '爱因斯坦张量自动满足缩并比安基恒等式 $\\nabla_\\mu G^{\\mu\\nu}\\equiv 0$，它正是微分同胚不变性的诺特恒等式，强迫物质能动量局域守恒。'
    },
    actionOrLaw: {
      name: '爱因斯坦-希尔伯特作用量与场方程',
      latex: 'S_{\\text{EH}} = \\frac{c^4}{16\\pi G}\\int (R - 2\\Lambda)\\sqrt{-g}\\,d^4x + S_m \\implies G_{\\mu\\nu} + \\Lambda g_{\\mu\\nu} = \\frac{8\\pi G}{c^4}T_{\\mu\\nu}',
      variationalMeaning: '对度规张量 $\\delta g^{\\mu\\nu}$ 变分直接导出弯曲时空动力学：物质能动张量决定里奇曲率，自由粒子沿弯曲度规测地线运动。'
    },
    dimensions: {
      keyScales: [
        { symbol: 'r_s', meaning: '史瓦西视界半径 $2GM/c^2$', typicalOrder: '太阳约 $2.95\\,\\text{km}$，地球约 $8.87\\,\\text{mm}$' },
        { symbol: 'r_{\\text{ph}}', meaning: '光子球不稳定圆轨道半径 $1.5\\,r_s$', typicalOrder: '临界捕获碰撞参数 $b_c = \\frac{3\\sqrt{3}}{2}r_s \\approx 2.598\\,r_s$' },
        { symbol: 'h_c', meaning: '地球卫星 GR 与 SR 钟差抵消轨高 $R_\\oplus/2$', typicalOrder: '约 $3185\\,\\text{km}$（ISS 低于此故慢，GPS 高于此故快）' }
      ],
      dimensionlessGroups: [
        { name: '引力致密度 $\\Xi$', formula: '\\Xi = \\frac{r_s}{r} = \\frac{2GM}{rc^2}', physicalMeaning: '$\\Xi\\ll 1$ 弱场牛顿区；$\\Xi\\sim 0.3$ 中子星强场；$\\Xi=1$ 事件视界形成' },
        { name: '卫星相对论频移比', formula: '\\left|\\frac{\\Delta t_{\\text{GR}}}{\\Delta t_{\\text{SR}}}\\right| = \\frac{2h}{R_\\oplus}', physicalMeaning: '轨高 $h > R_\\oplus/2$ 时引力蓝移压倒动钟变慢（GPS 净快 $+38.6\\,\\mu\\text{s/d}$）' }
      ]
    },
    limits: [
      { limitExpr: '\\Xi \\ll 1, \\; v \\ll c', recovers: '牛顿引力泊松方程 $\\nabla^2\\Phi = 4\\pi G\\rho$', explanation: '度规微扰 $g_{00}\\approx -(1+2\\Phi/c^2)$，测地线方程退化为 $\\ddot{\\vec{r}}=-\\nabla\\Phi$。' },
      { limitExpr: 'b \\gg r_s', recovers: '爱因斯坦弱场光线偏折 $\\Delta\\phi = 2r_s/b = 4GM/(bc^2)$', explanation: '精确为牛顿等效原理预言值的 2 倍（时间弯曲与空间弯曲各贡献一半）。' }
    ],
    failureBoundary: {
      criterion: 'r \\to 0 \\text{（经典奇点）或 } r_s \\sim \\ell_P = \\sqrt{\\hbar G/c^3} \\approx 1.6\\times 10^{-35}\\,\\text{m}',
      breaksWhen: '史瓦西中心 $r=0$ 处克雷奇曼曲率标量 $R_{\\mu\\nu\\rho\\sigma}R^{\\mu\\nu\\rho\\sigma} \\propto r^{-6}$ 发散，经典连续时空几何在普朗克尺度彻底失效。',
      nextTheory: '黑洞热力学与霍金辐射（rel-bh-thermo）及量子引力探索'
    },
    selfCheckPrompt: '自检：为什么 GPS 导航卫星如果不修正广义相对论引力红移（$+45.7\\,\\mu\\text{s/d}$）与狭义相对论动钟变慢（$-7.2\\,\\mu\\text{s/d}$），每天定位就会漂移超过 $11\\,\\text{km}$？'
  },

  'rel-gw': {
    tier: 'lite',
    domain: 'physics',
    essenceQuestion: '既然电磁波有偶极辐射，为什么引力波的最低辐射阶数却是四极辐射，且双黑洞并合时频率和振幅为何同步上扬形成“啁啾”？',
    symmetry: {
      groupOrPrinciple: '线性化度规规范不变性与质心系总质量/总动量/总角动量守恒',
      conservedQuantity: '引力波携带的能量与角动量流（无偶极辐射保证双星轨道稳定演化至并合）',
      noetherLink: '质量守恒禁止单极辐射，动量守恒禁止质量偶极辐射（$\\ddot{\\vec{d}}=\\dot{\\vec{P}}=0$），故最低阶非零辐射必为质量四极矩三阶时间导数。'
    },
    actionOrLaw: {
      name: '线性化度规波动方程与爱因斯坦四极辐射公式',
      latex: '\\Box \\bar{h}_{\\mu\\nu} = -\\frac{16\\pi G}{c^4}T_{\\mu\\nu}, \\qquad P_{\\text{GW}} = \\frac{G}{5c^5}\\left\\langle \\dddot{Q}_{ij}\\dddot{Q}^{ij}\\right\\rangle',
      variationalMeaning: '在横向无迹（TT）规范下，引力波仅有 $+, \\times$ 两种自旋-2 四极剪切偏振模式，以光速 $c$ 传播。'
    },
    dimensions: {
      keyScales: [
        { symbol: 'h', meaning: '无量纲时空应变幅度 $\\Delta L / L$', typicalOrder: 'LIGO 首例 GW150914 峰值约 $10^{-21}$' },
        { symbol: '\\mathcal{M}_c', meaning: '啁啾质量 $(m_1 m_2)^{3/5}(m_1+m_2)^{-1/5}$', typicalOrder: '恒星级双黑洞 $10\\text{--}50\\,M_\\odot$' }
      ],
      dimensionlessGroups: [
        { name: '普朗克光度比', formula: '\\frac{P_{\\text{GW}}}{c^5/G}', physicalMeaning: '$c^5/G \\approx 3.6\\times 10^{52}\\,\\text{W}$ 是引力辐射天然功率标尺，双黑洞并合瞬间可达其 $0.1\\%$' },
        { name: '轨道相对论参数', formula: 'x_{\\text{PN}} = \\left(\\frac{\\pi G M f_{\\text{GW}}}{c^3}\\right)^{2/3}', physicalMeaning: '控制后牛顿展开收敛性；$x_{\\text{PN}}\\sim 1/6$ 进入最内稳定圆轨道（ISCO）并合' }
      ]
    },
    limits: [
      { limitExpr: 'f \\ll f_{\\text{ISCO}}', recovers: '旋近阶段啁啾标度 $\\dot{f} \\propto \\mathcal{M}_c^{5/3} f^{11/3}$', explanation: '轨道衰减放出引力波使半径收缩、公转加快，频率与应变振幅同步攀升。' },
      { limitExpr: 'h \\propto 1/D_L', recovers: '振幅而非能流按距离倒数衰减', explanation: '干涉仪直接测应变振幅 $h$，探测灵敏度翻倍可使可探测宇宙体积扩大 $2^3=8$ 倍。' }
    ],
    failureBoundary: {
      criterion: 'v/c \\gtrsim 0.4 \\text{（并合强场非线性区）}',
      breaksWhen: '最后数圈强场并合与铃宕（Ringdown）阶段线性弱场微扰失效，必须依赖数值相对论直接求解完整非线性能动-曲率偏微分方程。',
      nextTheory: '克尔旋转黑洞铃宕与准简正模（rel-bh-thermo）'
    },
    selfCheckPrompt: '自检：为何把一个完全球对称脉动的恒星放在广义相对论中，它无论剧烈膨胀还是收缩都不会发出任何引力波？（提示：伯克霍夫定理与零四极矩）'
  },

  'rel-bh-thermo': {
    tier: 'deep',
    domain: 'physics',
    essenceQuestion: '为什么黑洞熵按二维视界面积而非三维体积标度？而牛顿常数负质量量纲 $[G_N]=M^{-2}$ 又如何同时决定广义相对论在 $E\\ll M_P$ 是严格低能有效场论、在普朗克能标却必须寻求量子引力 UV 完备？',
    symmetry: {
      groupOrPrinciple: '四维微分同胚不变性、克尔轴对称稳态 Killing 矢量场与全息体-边对称对偶（AdS/CFT 边界共形群）',
      conservedQuantity: '黑洞无毛三参数 $(M, J, Q)$、广义热力学第二定律 $\\delta(S_{\\text{BH}} + S_{\\text{ext}}) \\ge 0$ 与黑洞蒸发全过程量子幺正性（Page 曲线）',
      noetherLink: '视界作为因果边界将外部观察者与内部模式纠缠截断，偏迹自然导出热辐射谱；按面积标度的熵暗示体时空局域自由度存在冗余，真实独立自由度编码在低一维全息边界的纠缠几何上。'
    },
    actionOrLaw: {
      name: '贝肯斯坦-霍金全息面积熵、Ryu-Takayanagi 纠缠公式与引力 EFT 作用量',
      latex: 'S_{\\text{BH}} = \\frac{k_B c^3 A}{4 G \\hbar} = \\frac{k_B A}{4\\ell_P^2}, \\qquad S_A = \\frac{\\operatorname{Area}(\\gamma_A)}{4 G_N}, \\qquad S_{\\text{grav}}^{\\text{EFT}} = \\int d^4x\\sqrt{-g}\\left(\\frac{M_P^2}{2}R + c_1 R^2 + \\frac{c_3}{M_P^2}R^3 + \\cdots\\right)',
      variationalMeaning: '首次将引力 $G$、相对论 $c$、量子 $\\hbar$ 与热力学 $k_B$ 熔铸于同一熵定律；由于 $[G_N]=M^{-2}$，爱因斯坦-希尔伯特作用量是按 $(E/M_P)^2$ 展开的低能有效场论，而 RT 极小曲面变分将体时空面积与边界纠缠熵直接统一。'
    },
    dimensions: {
      keyScales: [
        { symbol: 'M_P = \\sqrt{\\hbar c/G_N}', meaning: '普朗克质量（引力微扰 EFT 紫外截断能标）', typicalOrder: '$1.22\\times 10^{19}\\,\\text{GeV}/c^2 \\approx 2.18\\times 10^{-8}\\,\\text{kg}$' },
        { symbol: '\\ell_P = \\sqrt{\\hbar G_N/c^3}', meaning: '普朗克长度（全息面积熵基本像素尺度）', typicalOrder: '$1.616\\times 10^{-35}\\,\\text{m}$（每 $4\\ell_P^2$ 对应 $1\\,k_B$ 熵）' },
        { symbol: 'T_H(M_\\odot)', meaning: '一倍太阳质量黑洞霍金温度与蒸发寿命 $\\tau_{\\text{evap}}\\propto M^3$', typicalOrder: '$6.2\\times 10^{-8}\\,\\text{K}$，寿命约 $10^{67}\\,\\text{yr}$' }
      ],
      dimensionlessGroups: [
        { name: '引力微扰圈展开参数', formula: '\\frac{G_N E^2}{\\hbar c^5} = \\left(\\frac{E}{M_P c^2}\\right)^2', physicalMeaning: '$E\\ll M_P$ 时引力 EFT 严格可算；$E\\to M_P$ 时每高一圈需新曲率抵消项，微扰不可重整化崩溃' },
        { name: '全息面积熵数', formula: '\\frac{S_{\\text{BH}}}{k_B} = \\frac{A}{4\\ell_P^2}', physicalMeaning: '按二维视界面积而非体积标度（太阳质量黑洞约 $10^{77}$），直指体-边全息原理与 RT 纠缠几何' },
        { name: '克尔无量纲自旋 $a_*$', formula: 'a_* = \\frac{c J}{G M^2} \\in [0, 1)', physicalMeaning: '决定能层厚度与参考系拖拽强弱；$a_*\\to 1$ 为极端克尔黑洞，表面引力与霍金温度趋零' }
      ]
    },
    limits: [
      { limitExpr: 'E \\ll M_P c^2 \\; (r \\gg \\ell_P)', recovers: '严格可算的引力低能有效场论（EFT 一圈量子修正）', explanation: '高维曲率抵消项被 $(E/M_P)^{2n}$ 强力压制，无需知晓普朗克尺度终极理论即可精确计算牛顿势量子修正 $\\delta V/V\\propto G\\hbar/(r^2 c^3)$。' },
      { limitExpr: '\\hbar \\to 0', recovers: '经典克尔黑洞（$T_H\\to 0$，霍金面积定理 $\\delta A \\ge 0$）', explanation: '关闭量子真空涨落后黑洞不再蒸发，保留能层参考系拖拽与彭罗斯转动能量提取（上限 $29.3\\%$ 质能）。' },
      { limitExpr: 'a_* \\to 0', recovers: '史瓦西无旋黑洞（能层消失，视界回归 $r_s$）', explanation: '角动量归零后参考系拖拽机制关闭，霍金温度退化为 $T_H = \\hbar c^3/(8\\pi G M k_B)$。' }
    ],
    failureBoundary: {
      criterion: 'E \\sim M_P c^2 \\; (r \\sim \\ell_P) \\text{ 或 } t > t_{\\text{Page}} \\text{（黑洞信息幺正性危机）}',
      breaksWhen: '因 $[G_N]=M^{-2}$，爱因斯坦引力微扰展开在普朗克能标 $M_P$ 不可重整化，且半经典近似无法独自闭合黑洞信息悖论。三条 UV 完备候选各有明确物理切入点与瓶颈：弦论用长度 $\\ell_s$ 延展弦抹平紫外发散并由闭弦无质量自旋-2 模自然预言引力子，但高维紧致化景观带来低能预言唯一性难题；AdS/CFT 全息对偶借边界共形场论纠缠与引力岛解析 Page 曲线，但真实宇宙为正宇宙学常数 dS 而非 AdS；圈量子引力（LQG）背景无关地导出离散面积/体积谱，但低能经典广义相对论极限与物质场耦合尚未完全闭环。',
      nextTheory: '有效场论与算符量纲计数（prt-qft）及量子纠缠与开放系统（qm-entangle）'
    },
    selfCheckPrompt: '自检：牛顿引力常数 $[G_N]=M^{-2}$ 与费米弱作用常数 $[G_F]=M^{-2}$ 具有相同的负质量量纲。为何费米理论在 $300\\,\\text{GeV}$ 已被 $W/Z$ 与希格斯成功 UV 完备，而引力在 $M_P\\approx 1.22\\times 10^{19}\\,\\text{GeV}$ 的 UV 完备至今仍是三大路线并行攻坚的开放前沿？'
  },

  // ==================== 5. 量子力学与原子物理 (5) ====================
  'qm-wave': {
    tier: 'deep',
    domain: 'physics',
    essenceQuestion: '经典粒子撞上高于自身能量的势垒必被 100% 弹回，为什么微观粒子的概率幅波能以指数衰减的渐逝波直接穿透势垒？',
    symmetry: {
      groupOrPrinciple: '波函数全局 $U(1)$ 相位对称性 $\\psi \\to e^{i\\theta}\\psi$ 与时间演化幺正性',
      conservedQuantity: '总概率归一化 $\\int |\\psi|^2 d^3r = 1$ 与局域概率流守恒 $\\partial_t\\rho + \\nabla\\cdot\\vec{j} = 0$',
      noetherLink: '薛定谔拉氏量仅依赖 $\\psi^*\\psi$ 与 $|\\nabla\\psi|^2$，对全局复相位旋转不变，诺特定理直接导出概率守恒连续性方程（反射率 $R$ + 透射率 $T = 1$）。'
    },
    actionOrLaw: {
      name: '薛定谔场作用量与一维矩形势垒精确透射率',
      latex: 'S = \\int dt\\,d^3x\\left[i\\hbar\\psi^*\\dot{\\psi} - \\frac{\\hbar^2}{2m}|\\nabla\\psi|^2 - V|\\psi|^2\\right], \\qquad T = \\left[1 + \\frac{V_0^2}{4E(V_0-E)}\\sinh^2(\\kappa a)\\right]^{-1}',
      variationalMeaning: '对 $\\psi^*$ 变分直接给出含时薛定谔方程；在 $E<V_0$ 禁区内波矢变为虚数 $k=i\\kappa$，波函数呈指数衰减而非截断归零。'
    },
    dimensions: {
      keyScales: [
        { symbol: '\\lambda_{\\text{dB}}', meaning: '德布罗意波长 $h/p$', typicalOrder: '$1\\,\\text{eV}$ 电子约 $1.23\\,\\text{nm}$' },
        { symbol: '\\kappa^{-1}', meaning: '势垒穿透衰减特征长度 $\\hbar/\\sqrt{2m(V_0-E)}$', typicalOrder: '$V_0-E = 4\\,\\text{eV}$ 电子约 $0.1\\,\\text{nm}$（$1\\,\\text{Å}$）' }
      ],
      dimensionlessGroups: [
        { name: '势垒不透明度 $\\kappa a$', formula: '\\kappa a = \\frac{a\\sqrt{2m(V_0 - E)}}{\\hbar}', physicalMeaning: '隧穿核心无量纲数：$T \\sim e^{-2\\kappa a}$；STM 针尖高度每变 $1\\,\\text{Å}$，隧穿电流剧变约 1 个数量级' },
        { name: '能量势垒比 $E/V_0$', formula: '\\epsilon = \\frac{E}{V_0}', physicalMeaning: '$\\epsilon < 1$ 为纯量子隧穿区；$\\epsilon > 1$ 为上方散射共振透射区（拉姆绍尔-汤森共振）' }
      ]
    },
    limits: [
      { limitExpr: '\\hbar \\to 0 \\; (\\kappa a \\to \\infty)', recovers: '经典阶跃函数 $T(E) = \\Theta(E - V_0)$', explanation: '禁区指数因子 $e^{-2\\kappa a}\\to 0$，能量低于势垒必全反射，高于势垒必全透射。' },
      { limitExpr: '\\kappa a \\gg 1', recovers: 'WKB 指数近似 $T \\approx 16\\epsilon(1-\\epsilon)e^{-2\\kappa a}$', explanation: '当势垒足够厚时 $\\sinh(\\kappa a)\\approx \\frac{1}{2}e^{\\kappa a}$，透射率呈现对厚度和质量根号的极端指数敏感性。' },
      { limitExpr: 'E \\gg V_0', recovers: '自由粒子平面波 $T \\to 1$', explanation: '势垒扰动相对动能可忽略，粒子几乎无反射穿过。' }
    ],
    failureBoundary: {
      criterion: 'V_0 \\gtrsim 2 m_e c^2 \\approx 1.022\\,\\text{MeV} \\text{ 或 强环境退相干}',
      breaksWhen: '超高势垒下非相对论薛定谔方程遭遇相对论克莱因佯谬（真空激发正负电子对使势垒反常变透明），单粒子概率守恒失效，必须升级为狄拉克场论。',
      nextTheory: '希尔伯特空间算符体系（qm-hilbert）与量子场论（prt-qft）'
    },
    selfCheckPrompt: '自检：若保持势垒高度 $V_0 - E$ 与厚度 $a$ 不变，把入射粒子从电子换成质子（质量增大约 1836 倍），不透明度 $\\kappa a$ 增大多少倍？这对隧穿概率意味着什么？（参考：$\\kappa\\propto\\sqrt{m}$ 增大约 43 倍，隧穿概率几乎瞬间归零）'
  },

  'qm-hilbert': {
    tier: 'deep',
    domain: 'physics',
    essenceQuestion: '海森堡不确定性原理究竟是测量仪器的“技术笨拙”，还是希尔伯特空间非对易算符与傅里叶对偶写死在宇宙底层的数学必然？',
    symmetry: {
      groupOrPrinciple: '海森堡-外尔正则对易代数 $[\\hat{x}, \\hat{p}] = i\\hbar$ 与空间平移生成元 $\\hat{p} = -i\\hbar\\partial_x$',
      conservedQuantity: '希尔伯特空间态矢量内积模长 $\\langle\\psi|\\psi\\rangle = 1$（斯通定理保证厄米哈密顿量生成幺正演化 $U(t)=e^{-i\\hat{H}t/\\hbar}$）',
      noetherLink: '若厄米可观测量 $\\hat{A}$ 与哈密顿量对易 $[\\hat{A},\\hat{H}]=0$，则其期望值与概率分布永不随时间改变——这就是诺特定理的量子算符版本。'
    },
    actionOrLaw: {
      name: '罗伯逊-海森堡不确定性关系与埃伦费斯特演进定理',
      latex: '\\sigma_A \\sigma_B \\ge \\frac{1}{2}\\left|\\langle[\\hat{A},\\hat{B}]\\rangle\\right| \\implies \\Delta x\\,\\Delta p \\ge \\frac{\\hbar}{2}, \\qquad \\sigma(t) = \\sigma_0\\sqrt{1 + \\left(\\frac{\\hbar t}{2m\\sigma_0^2}\\right)^2}',
      variationalMeaning: '位置波函数 $\\psi(x)$ 与动量波函数 $\\tilde{\\psi}(p)$ 互为傅里叶变换；高斯波包是唯一饱和下界 $\\Delta x\\Delta p = \\hbar/2$ 的最小不确定态。'
    },
    dimensions: {
      keyScales: [
        { symbol: 't_d', meaning: '自由波包展宽特征时间 $2m\\sigma_0^2/\\hbar$', typicalOrder: '电子 $\\sigma_0=1\\,\\text{Å}$ 仅约 $1.7\\times 10^{-16}\\,\\text{s}$；$1\\,\\text{g}$ 弹珠 $\\sigma_0=1\\,\\mu\\text{m}$ 达 $10^{19}\\,\\text{s}$' },
        { symbol: '\\Delta p_{\\min}', meaning: '空间局域化带来的零点动量展宽 $\\hbar/(2\\sigma_0)$', typicalOrder: '禁闭越紧，量子动能压力越大' }
      ],
      dimensionlessGroups: [
        { name: '相空间面积（以 $\\hbar/2$ 为单位）', formula: '\\mathcal{U} = \\frac{2\\,\\Delta x\\,\\Delta p}{\\hbar} \\ge 1', physicalMeaning: '任意物理量子态的相空间不确定性面积永远不能低于 1 个普朗克量子单元' },
        { name: '无量纲展宽时间', formula: '\\tau = \\frac{\\hbar t}{2 m \\sigma_0^2}', physicalMeaning: '$\\tau \\ll 1$ 波包近似刚性平移；$\\tau \\gg 1$ 波包按 $\\sigma(t)\\approx (\\Delta p/m)t$ 线性弥散' }
      ]
    },
    limits: [
      { limitExpr: '\\hbar \\to 0 \\text{ 或 } m\\sigma_0^2 \\to \\infty', recovers: '经典质点轨道（波包永不展宽，埃伦费斯特退化为牛顿方程）', explanation: '展宽时间 $t_d\\to\\infty$，位置与动量算符对易，宏观物体看起来具备精确轨道。' },
      { limitExpr: '\\sigma_0 \\to 0', recovers: '动量完全弥散（$\\Delta p\\to\\infty$），波包瞬时爆炸性扩散', explanation: '过度压缩空间位置必以极宽的动量频谱为代价，导致高速色散弥散。' }
    ],
    failureBoundary: {
      criterion: '开放系统非幺正退相干（需密度矩阵林德布拉德主方程）或相对论真空涨落',
      breaksWhen: '纯态矢量 $|\\psi\\rangle$ 无法描述与环境纠缠后的混合态；且在相对论量子力学中“位置算符”局域化至康普顿波长 $\\lambda_C=\\hbar/(mc)$ 以下会自发激发正负粒子对。',
      nextTheory: '量子纠缠与退相干（qm-entangle）及二次量子化场论（prt-qft）'
    },
    selfCheckPrompt: '自检：为什么一个自由传播的高斯波包，在 $t=0$ 时刻初始宽度 $\\sigma_0$ 压得越窄，经过相同时间 $t$ 后反而变得越宽？（提示：$\\sigma(t)\\approx \\frac{\\hbar t}{2m\\sigma_0}$ 反比于 $\\sigma_0$）'
  },

  'qm-spin': {
    tier: 'lite',
    domain: 'physics',
    essenceQuestion: '电子自旋为何绝不是经典小球在绕轴自转，而旋转 $360^\\circ$ 后波函数竟然反号？在真实开放量子比特中，为何能量弛豫 $T_1$ 又必然对相干时间 $T_2$ 设下 $T_2\\le 2T_1$ 的硬上限？',
    symmetry: {
      groupOrPrinciple: '三维旋转群的二重覆盖群 $SU(2)$（泡利矩阵生成元 $\\sigma_i$ 满足 $[\\sigma_i,\\sigma_j]=2i\\epsilon_{ijk}\\sigma_k$）',
      conservedQuantity: '自旋角动量模方 $\\hat{S}^2 = \\frac{3}{4}\\hbar^2$ 与布洛赫矢量长度 $|\\vec{r}| = 1$（纯态无退相干时；开放系 Lindblad 耗散使其收缩入球内 $|\\vec{r}|<1$）',
      noetherLink: '$SU(2)$ 是 $SO(3)$ 的拓扑二重覆盖，这允许自然界存在旋转 $2\\pi$ 变负号的半整数旋量（费米子），进而由自旋-统计定理导出泡利不相容原理。'
    },
    actionOrLaw: {
      name: '二能级拉比驱动哈密顿量与开放布洛赫-Lindblad 弛豫律',
      latex: '\\hat{H} = \\frac{\\hbar}{2}\\left(\\Delta\\,\\sigma_z + \\Omega\\,\\sigma_x\\right), \\qquad \\frac{1}{T_2} = \\frac{1}{2T_1} + \\frac{1}{T_\\phi}',
      variationalMeaning: '理想幺正演化等价于布洛赫单位球面上的刚体进动；接入环境 Lindblad 跃迁算符 $L_1=\\sqrt{1/T_1}\\,\\sigma_-$（能量弛豫）与 $L_\\phi=\\sqrt{1/(2T_\\phi)}\\,\\sigma_z$（纯退相位）后，自然导出 $1/T_2 = 1/(2T_1)+1/T_\\phi$ 退相干铁律。'
    },
    dimensions: {
      keyScales: [
        { symbol: '\\mu_B', meaning: '玻尔磁子 $e\\hbar/(2m_e)$', typicalOrder: '$9.274\\times 10^{-24}\\,\\text{J/T} \\approx 57.9\\,\\mu\\text{eV/T}$' },
        { symbol: 'T_1,\\, T_2,\\, T_\\phi', meaning: '纵向能量弛豫、横向总退相干与纯退相位时间（满足 $T_2\\le 2T_1$）', typicalOrder: '超导量子比特 $\\sim 100\\,\\mu\\text{s}$，离子阱可达秒级' }
      ],
      dimensionlessGroups: [
        { name: '失谐-拉比比', formula: '\\frac{\\Delta}{\\Omega}', physicalMeaning: '$\\Delta=0$ 共振时跃迁概率可达 100%；$|\\Delta|\\gg\\Omega$ 时跃迁幅值按 $(\\Omega/\\Delta)^2$ 被压制' },
        { name: '单比特门相干品质因子', formula: '\\Omega T_2', physicalMeaning: '决定量子比特在 Lindblad 退相干抹平相位前可执行的高保真拉比翻转次数' }
      ]
    },
    limits: [
      { limitExpr: '\\Delta = 0, \\; T_1, T_2 \\to \\infty', recovers: '理想无阻尼拉比振荡（布洛赫球大圆周期翻转）', explanation: '布洛赫矢量在 $|0\\rangle$ 与 $|1\\rangle$ 两极间以频率 $\\Omega$ 完整来回振荡。' },
      { limitExpr: 'T_\\phi \\to \\infty \\text{（零纯退相位极限）}', recovers: '能量弛豫受限上限 $T_2 = 2T_1$', explanation: '即使彻底消除 $\\sigma_z$ 频率抖动，振幅阻尼 $L_1\\propto\\sigma_-$ 仍令非对角相干以 $1/(2T_1)$ 衰减，故 $T_2$ 永不能超过 $2T_1$。' }
    ],
    failureBoundary: {
      criterion: '\\Omega \\gtrsim \\omega_0 \\text{（破旋波近似）或 非马尔可夫 } 1/f \\text{ 磁通噪声}',
      breaksWhen: '超强共振驱动下反旋波项引发布洛赫-西格特频移；真实超导/原子比特存在第三能级泄漏与低频非马尔可夫 $1/f$ 退相位噪声（可用自旋回波部分抑制）。',
      nextTheory: '多体量子纠缠、Lindblad 开放系统与量子纠错（qm-entangle）及氢原子精细结构（qm-hydrogen）'
    },
    selfCheckPrompt: '自检：为何在开放量子比特中即使把纯退相位 $1/T_\\phi$ 彻底降为零，横向相干时间 $T_2$ 依然受限于 $2T_1$？而当微波驱动存在非零失谐 $\\Delta \\neq 0$ 时，为什么拉比频率 $\\Omega_{\\text{eff}}=\\sqrt{\\Omega^2+\\Delta^2}$ 更快但最大翻转幅度却小于 1？'
  },

  'qm-entangle': {
    tier: 'deep',
    domain: 'physics',
    essenceQuestion: '纠缠粒子既能以 $2\\sqrt{2}$ 击穿局域隐变量界限又严守因果红线；可真实环境偏迹如何借 Lindblad 退相干筛选出经典指针态，而量子纠错又如何反用纠缠压制逻辑错误？',
    symmetry: {
      groupOrPrinciple: '自旋单态全局 $SU(2)$ 旋转不变性、CPTP 开放量子演化守恒结构与纠错稳定子群 $\\langle Z_1 Z_2, Z_2 Z_3\\rangle$',
      conservedQuantity: '两体总自旋 $S_{\\text{tot}}=0$ 严格反关联、约化密度矩阵无信号条件、$\\operatorname{Tr}\\rho = 1$ 及稳定子本征值综合征',
      noetherLink: '单态旋转对称迫使关联仅取决于测量夹角；稳定子群将逻辑信息藏进受保护的纠缠子空间，使奇偶检验只读错误位置而不破坏叠加系数。'
    },
    actionOrLaw: {
      name: 'CHSH 贝尔界、Lindblad 开放系统主方程与三比特纠错律',
      latex: '|S_{\\text{CHSH}}| \\le 2 < 2\\sqrt{2}, \\qquad \\dot{\\rho} = -\\frac{i}{\\hbar}[H,\\rho] + \\sum_k \\gamma_k\\!\\left(L_k\\rho L_k^\\dagger - \\frac{1}{2}\\{L_k^\\dagger L_k,\\rho\\}\\right), \\qquad p_L = 3p^2 - 2p^3',
      variationalMeaning: '孤立纯态由幺正演化维持非局域关联；系统-环境偏迹 $\\rho_S=\\operatorname{Tr}_E|\\Psi_{SE}\\rangle\\langle\\Psi_{SE}|$ 经 Lindblad 主方程按 $\\tau_D$ 熄灭非对角相干并选出经典指针态；稳定子纠错则在 $p<p_{\\text{th}}$ 下实现逻辑错误指数压制。'
    },
    dimensions: {
      keyScales: [
        { symbol: 'S_{\\text{CHSH}}', meaning: '无量纲贝尔关联见证量与临界可见度 $V_c=1/\\sqrt{2}$', typicalOrder: '经典上限 $2$，量子齐雷尔森界 $2\\sqrt{2}\\approx 2.828$' },
        { symbol: '\\tau_D', meaning: '环境诱导非对角相干熄灭时间 $|\\rho_{01}(t)|\\propto e^{-t/\\tau_D}$', typicalOrder: '室温宏观尘埃 $\\sim 10^{-20}\\,\\text{s}$，超导量子比特 $\\sim 100\\,\\mu\\text{s}$' },
        { symbol: 'p_{\\text{th}}', meaning: '二维表面码容错量子纠错物理错误率阈值', typicalOrder: '约 $10^{-2}$（$1\\%$ 量级），低于此阈值增大码距 $d$ 即可指数压低 $p_L$' }
      ],
      dimensionlessGroups: [
        { name: '量子态可见度 $V$', formula: 'V \\in [0, 1], \\qquad S(V) = 2\\sqrt{2}\\,V', physicalMeaning: '当环境退相干把可见度拉低至 $V \\le 1/\\sqrt{2}$ 时，贝尔破缺消失，关联可被经典隐变量模拟' },
        { name: '冯·诺依曼纠缠熵', formula: 'S_E = -\\operatorname{Tr}(\\rho_S \\ln \\rho_S)', physicalMeaning: '衡量系统与另一子系统/环境的纠缠程度：纯直积态 $S_E=0$，最大纠缠态 $S_E = \\ln 2$（1 ebit）' },
        { name: '容错阈值比 $p/p_{\\text{th}}$', formula: 'p_L^{(3)} = 3p^2 - 2p^3, \\qquad p_L^{(\\text{SC})} \\propto \\left(\\frac{p}{p_{\\text{th}}}\\right)^{(d+1)/2}', physicalMeaning: '三比特位翻转码在 $p<1/2$ 盈利；表面码在 $p<p_{\\text{th}}$ 下随码距 $d$ 呈指数容错压制' }
      ]
    },
    limits: [
      { limitExpr: 'V \\to 0 \\; (t \\gg \\tau_D)', recovers: '环境筛选后的经典指针态混合（$S\\to 0$，非对角相干归零）', explanation: '环境窃取路径/自旋信息并正交化后，密度矩阵对角化为经典概率分布，量子干涉彻底消失。' },
      { limitExpr: '\\rho_A = \\operatorname{Tr}_B|\\Psi^-\\rangle\\langle\\Psi^-|', recovers: '单端恒为完全随机 $\\frac{1}{2}\\mathbf{I}$（无超光速通信定理）', explanation: '无论 Bob 在远端选什么测量基，Alice 单独看到的统计永远是 $50\\%/50\\%$，必须经经典信道比对才能看见关联。' },
      { limitExpr: 'p < p_{\\text{th}}, \\; d \\to \\infty', recovers: '容错逻辑比特无错演化极限（$p_L \\to 0$）', explanation: '借稳定子非破坏测量持续抽走环境注入的熵，在有噪物理硬件上重建近乎理想的相干逻辑子空间。' }
    ],
    failureBoundary: {
      criterion: 'p \\ge p_{\\text{th}} \\text{（纠错越纠越错）或 非马尔可夫记忆环境 / 关联串扰错误}',
      breaksWhen: '物理错误率高于阈值时冗余比特引入的新错误超过纠错收益；强耦合低频 $1/f$ 噪声或宇宙线导致的多比特关联错误会破坏马尔可夫 Lindblad 与独立错误假设，威胁容错阈值。',
      nextTheory: '拓扑量子计算与拓扑序（cnd-topo）及全息纠缠熵（rel-bh-thermo）'
    },
    selfCheckPrompt: '自检：（1）CHSH 实验中白噪声把可见度压至 $V=0.65$ 时最大 $S=2\\sqrt{2}\\times 0.65\\approx 1.84 < 2$，还能证伪局域隐变量吗？（2）三比特位翻转码中，若物理翻转概率 $p=0.01$，逻辑错误率 $p_L = 3p^2 - 2p^3$ 压低了多少倍？为何测量稳定子 $Z_1 Z_2$ 不会坍缩 $\\alpha|000\\rangle+\\beta|111\\rangle$ 的叠加系数？'
  },

  'qm-hydrogen': {
    tier: 'lite',
    domain: 'physics',
    essenceQuestion: '为何经典绕核电子应在 $10^{-11}\\,\\text{s}$ 内辐射坍缩进原子核，而量子氢原子却能靠不确定性支撑出稳定的离散轨道壳层与精细光谱？',
    symmetry: {
      groupOrPrinciple: '三维旋转对称 $SO(3)$ 与库仑 $1/r$ 势隐藏的四维旋转对称群 $SO(4)$',
      conservedQuantity: '能量 $E_n$、角动量 $(l,m)$ 及量子拉普拉斯-龙格-楞次矢量（解释不同 $l$ 能级意外简并）',
      noetherLink: '$SO(3)$ 保证磁量子数 $m$ 的 $2l+1$ 重简并；隐藏的 $SO(4)$ 对称性进一步锁死 $E_n$ 仅依赖主量子数 $n$ 而与角量子数 $l$ 无关。'
    },
    actionOrLaw: {
      name: '库仑中心力场定态薛定谔方程与里德伯能级',
      latex: '\\left(-\\frac{\\hbar^2}{2\\mu}\\nabla^2 - \\frac{e^2}{4\\pi\\varepsilon_0 r}\\right)\\psi_{nlm} = E_n\\psi_{nlm}, \\qquad E_n = -\\frac{13.6\\,\\text{eV}}{n^2}',
      variationalMeaning: '总能量 $E(r) \\sim \\frac{\\hbar^2}{2m r^2} - \\frac{e^2}{4\\pi\\varepsilon_0 r}$ 对半径变分极小化直接锁出玻尔半径 $a_0$ 与基态电离能，防止原子坍缩。'
    },
    dimensions: {
      keyScales: [
        { symbol: 'a_0', meaning: '玻尔半径 $4\\pi\\varepsilon_0\\hbar^2/(m_e e^2) = \\hbar/(m_e c\\alpha)$', typicalOrder: '$0.529\\,\\text{Å} = 5.29\\times 10^{-11}\\,\\text{m}$' },
        { symbol: '\\mathrm{Ry}', meaning: '里德伯能量 $\\frac{1}{2}\\alpha^2 m_e c^2$', typicalOrder: '$13.606\\,\\text{eV}$' }
      ],
      dimensionlessGroups: [
        { name: '精细结构常数 $\\alpha$', formula: '\\alpha = \\frac{e^2}{4\\pi\\varepsilon_0\\hbar c} \\approx \\frac{1}{137.036}', physicalMeaning: '原子内电子速度 $v/c \\sim \\alpha$；精细结构劈裂 $\\Delta E_{\\text{FS}}/E_n \\sim \\alpha^2 \\sim 10^{-4}$' },
        { name: '塞曼-精细结构比', formula: '\\frac{\\mu_B B}{\\Delta E_{\\text{SO}}}', physicalMeaning: '弱场反常塞曼分裂；强场（$\\gg 1$）帕邢-巴克效应解耦自旋与轨道' }
      ]
    },
    limits: [
      { limitExpr: 'n \\to \\infty \\; (\\text{玻尔对应原理})', recovers: '相邻能级跃迁频率趋近经典开普勒轨道公转频率', explanation: '$\\Delta E/\\hbar \\propto n^{-3} = \\omega_{\\text{Kepler}}$，高激发里德伯原子无缝衔接经典电动力学。' },
      { limitExpr: 'B \\to 0', recovers: '磁量子数 $m$ 简并恢复', explanation: '外磁场撤去后 $SO(3)$ 空间各向同性恢复，塞曼劈裂合拢为单条谱线。' }
    ],
    failureBoundary: {
      criterion: '高精度光谱（$\\alpha^3$ 兰姆位移）或重原子（$Z\\alpha \\sim 1$）',
      breaksWhen: '非相对论薛定谔方程无法解释自旋-轨道耦合（需狄拉克方程）与 $2S_{1/2}$-$2P_{1/2}$ 兰姆位移（需 QED 真空涨落重整化）。',
      nextTheory: '晶体电子能带（cnd-band）与量子场论 QED（prt-qft）'
    },
    selfCheckPrompt: '自检：氢原子基态电子速度与光速之比恰好等于精细结构常数 $\\alpha \\approx 1/137$。为何对 $Z=79$ 的金原子内层 $1s$ 电子，非相对论薛定谔方程误差极大？（提示：内层速度 $v/c \\sim Z\\alpha \\approx 0.58$，相对论效应甚至决定了黄金为何呈黄色！）'
  },

  // ==================== 6. 凝聚态与量子材料 (5) ====================
  'cnd-band': {
    tier: 'lite',
    domain: 'physics',
    essenceQuestion: '金属和绝缘体内部同样挤满密集的离子实与阿伏伽德罗量级电子，为什么电子波能在完美晶体中几乎无阻穿行，却又在特定能量区间彻底被禁带封死？',
    symmetry: {
      groupOrPrinciple: '晶格离散空间平移群 $T_{\\vec{R}}$（$V(\\vec{r}+\\vec{R}) = V(\\vec{r})$）',
      conservedQuantity: '准动量（晶体动量 $\\hbar\\vec{k}$，在倒格矢 $\\vec{G}$ 模意义下守恒）',
      noetherLink: '离散平移对称通过布洛赫定理强制电子本征态写为平面波调制的周期函数 $\\psi_{n\\vec{k}}(\\vec{r}) = e^{i\\vec{k}\\cdot\\vec{r}}u_{n\\vec{k}}(\\vec{r})$，波矢折叠进第一布里渊区形成能带。'
    },
    actionOrLaw: {
      name: '布洛赫定理与 PN 结肖克莱整流方程',
      latex: '\\psi_{n\\vec{k}}(\\vec{r}+\\vec{R}) = e^{i\\vec{k}\\cdot\\vec{R}}\\psi_{n\\vec{k}}(\\vec{r}), \\qquad I(V) = I_s\\left(e^{\\frac{eV}{k_B T}} - 1\\right)',
      variationalMeaning: '布里渊区边界 $k=\\pm\\pi/a$ 处布拉格反射形成驻波对称/反对称组合，两者势能差直接撕开禁带宽度 $E_g$。'
    },
    dimensions: {
      keyScales: [
        { symbol: 'E_g', meaning: '半导体带隙宽度', typicalOrder: '硅 $1.12\\,\\text{eV}$，砷化镓 $1.42\\,\\text{eV}$，氮化镓 $3.4\\,\\text{eV}$' },
        { symbol: 'V_T', meaning: '热电压 $k_B T / e$', typicalOrder: '室温 $300\\,\\text{K}$ 约 $25.85\\,\\text{mV}$' }
      ],
      dimensionlessGroups: [
        { name: '带隙-热能比', formula: '\\frac{E_g}{k_B T}', physicalMeaning: '硅室温下 $E_g/(k_BT)\\approx 43$，故本征载流子浓度指数稀少，掺杂可将其精准调控 $10^8$ 倍' },
        { name: 'PN 结偏压比', formula: '\\frac{eV}{k_B T}', physicalMeaning: '控制耗尽层势垒高度与指数级单向整流电流开关比' }
      ]
    },
    limits: [
      { limitExpr: 'V_{\\text{lattice}} \\to 0', recovers: '自由电子抛物线色散 $E = \\hbar^2 k^2 / (2m_e)$（带隙归零）', explanation: '周期势消失后布里渊区边界不再发生布拉格劈裂，退化为简单金属。' },
      { limitExpr: 'T \\to 0', recovers: '本征半导体电导率趋零，成为严格绝缘体', explanation: '无热激发电子跨过带隙，满价带对电流净贡献为零。' }
    ],
    failureBoundary: {
      criterion: 'U / W \\gtrsim 1 \\text{（强电子-电子库仑关联）或强无序安德森局域化}',
      breaksWhen: '独立电子能带论预言半满带必为金属，但强在位库仑排斥 $U$ 会把电子原地锁死变成莫特绝缘体；强晶格无序也会破坏布洛赫扩展态。',
      nextTheory: '莫特强关联与自旋电子学（cnd-mott-spin）及拓扑绝缘体（cnd-topo）'
    },
    selfCheckPrompt: '自检：在 PN 结中不加外电压（$V=0$）时，为什么 P 区与 N 区交界处仍会自发形成内建电场与耗尽层，并且总电流严格为零？（提示：扩散电流与漂移电流动态平衡，费米能级拉平）'
  },

  'cnd-phonon': {
    tier: 'lite',
    domain: 'physics',
    essenceQuestion: '晶格里原子只是一堆彼此相连的经典小弹簧，为什么双原子晶格会裂出声学支与光学支，而低温固体比热为何偏离杜隆-珀蒂常数服从 $T^3$ 律？',
    symmetry: {
      groupOrPrinciple: '晶格离散平移对称 + 全局刚体平移对称（声学支 $\\omega(k\\to 0)=0$ 的戈德斯通保护）',
      conservedQuantity: '晶格振动准动量 $\\hbar\\vec{k}$（含倒格矢参与的乌姆克拉普散射）与声子数非守恒（化学势 $\\mu=0$）',
      noetherLink: '晶体结晶自发破缺了连续空间平移对称性，长波声学声子正是这一破缺必然涌现的无能隙戈德斯通玻色子。'
    },
    actionOrLaw: {
      name: '双原子链色散关系与德拜声子比热律',
      latex: '\\omega_\\pm^2(k) = C\\left(\\frac{1}{M_1}+\\frac{1}{M_2}\\right) \\pm C\\sqrt{\\left(\\frac{1}{M_1}+\\frac{1}{M_2}\\right)^2 - \\frac{4\\sin^2(ka/2)}{M_1 M_2}}, \\qquad C_V \\propto \\left(\\frac{T}{\\Theta_D}\\right)^3',
      variationalMeaning: '将耦合晶格哈密顿量经傅里叶简正坐标对角化并量子化，把集体振动转化为无相互作用的声子准粒子气体。'
    },
    dimensions: {
      keyScales: [
        { symbol: '\\Theta_D', meaning: '德拜特征温度 $\\hbar\\omega_D / k_B$', typicalOrder: '铜约 $343\\,\\text{K}$，金刚石高达 $2230\\,\\text{K}$' },
        { symbol: 'v_s', meaning: '固体长波声速 $a\\sqrt{C/(2M)}$', typicalOrder: '$3\\times 10^3\\text{--}10^4\\,\\text{m/s}$' }
      ],
      dimensionlessGroups: [
        { name: '原胞质量比 $M_2/M_1$', formula: 'r_M = \\frac{M_2}{M_1} \\ge 1', physicalMeaning: '$r_M = 1$ 时布里渊区边界带隙闭合退化为单原子链；$r_M > 1$ 打开声子禁带' },
        { name: '德拜约化温度', formula: '\\frac{T}{\\Theta_D}', physicalMeaning: '$T \\gg \\Theta_D$ 恢复经典杜隆-珀蒂定律 $3Nk_B$；$T \\ll \\Theta_D$ 高频声子冻结，呈德拜 $T^3$ 标度' }
      ]
    },
    limits: [
      { limitExpr: 'M_2 \\to M_1', recovers: '单原子晶格单一色散支（声子带隙彻底消失）', explanation: '晶胞周期减半，原光学支展开为单原子链的高波矢延伸。' },
      { limitExpr: 'k a \\ll 1', recovers: '连续介质弹性声波 $\\omega = v_s k$', explanation: '波长远大于原子间距时晶格离散性不可见，声学支呈现无色散线性声速。' }
    ],
    failureBoundary: {
      criterion: '非谐项（热膨胀与有限热导率）或接近熔点林德曼判据 $\\langle u^2\\rangle^{1/2}/a \\gtrsim 0.1$',
      breaksWhen: '纯谐振声子互不散射，意味着理想晶体热导率无穷大且热膨胀系数为零！真实热阻与热膨胀全部源于三次/四次晶格非谐相互作用。',
      nextTheory: '电声耦合与 BCS 超导（cnd-super）'
    },
    selfCheckPrompt: '自检：为何金刚石在室温（$300\\,\\text{K}$）下的摩尔比热远低于经典杜隆-珀蒂值 $3R$，而铅块在室温下却几乎精准等于 $3R$？（提示：比较两者的德拜温度 $\\Theta_D$ 与室温 $300\\,\\text{K}$）'
  },

  'cnd-super': {
    tier: 'deep',
    domain: 'physics',
    essenceQuestion: '两个电子天生带同种负电荷互相排斥，为何在低温金属中竟能配对凝聚成零电阻、完全排斥磁场的宏观量子超流体？',
    symmetry: {
      groupOrPrinciple: '电磁局域 $U(1)$ 规范对称性在超导体内部发生自发破缺（安德森-希格斯机制）',
      conservedQuantity: '超导环内磁通量子化 $\\Phi = n\\frac{h}{2e}$ 与无耗散约瑟夫森超流 $I = I_c\\sin\\varphi$',
      noetherLink: '库珀对带电 $2e$ 宏观凝聚后，电磁光子在超导体内通过“吃掉”相位戈德斯通模获得有效质量 $m_\\gamma \\propto 1/\\lambda_L$，磁场因此被指数排出体外的迈斯纳效应。'
    },
    actionOrLaw: {
      name: '金兹堡-朗道自由能泛函与约瑟夫森双方程',
      latex: 'F[\\Psi,\\vec{A}] = \\int d^3r\\left[\\alpha|\\Psi|^2 + \\frac{\\beta}{2}|\\Psi|^4 + \\frac{1}{2m^*}|(-i\\hbar\\nabla - 2e\\vec{A})\\Psi|^2 + \\frac{B^2}{2\\mu_0}\\right], \\quad I = I_c\\sin\\varphi, \\quad \\frac{d\\varphi}{dt} = \\frac{2eV}{\\hbar}',
      variationalMeaning: '对复序参量 $\\Psi^*$ 与矢势 $\\vec{A}$ 分别变分，同时导出超导相干长度 $\\xi$ 与伦敦穿透深度 $\\lambda_L$。'
    },
    dimensions: {
      keyScales: [
        { symbol: '\\Phi_0^{\\text{SC}}', meaning: '超导磁通量子 $h/(2e)$', typicalOrder: '$2.068\\times 10^{-15}\\,\\text{Wb}$（分母的 $2e$ 直接证明载流子是电子对！）' },
        { symbol: '\\Delta(0)', meaning: '零温 BCS 超导能隙 $1.764\\,k_B T_c$', typicalOrder: '铝约 $0.18\\,\\text{meV}$，铌约 $1.5\\,\\text{meV}$' }
      ],
      dimensionlessGroups: [
        { name: '金兹堡-朗道参数 $\\kappa_{\\text{GL}}$', formula: '\\kappa_{\\text{GL}} = \\frac{\\lambda_L}{\\xi}', physicalMeaning: '$\\kappa_{\\text{GL}} < 1/\\sqrt{2}$ 为第 I 类完全抗磁超导体；$> 1/\\sqrt{2}$ 为第 II 类（允许阿布里科索夫磁通涡旋穿透）' },
        { name: 'BCS 普适能隙比', formula: '\\frac{2\\Delta(0)}{k_B T_c} \\approx 3.53', physicalMeaning: '弱耦合声子媒介超导体的无材料依赖普适无量纲常数' }
      ]
    },
    limits: [
      { limitExpr: 'T \\to T_c^-', recovers: '超导能隙平方根闭合 $\\Delta(T) \\propto \\sqrt{1 - T/T_c}$', explanation: '呈标准二级平均场相变特征，临界磁场与超流密度同步归零。' },
      { limitExpr: 'I > I_c \\text{ 或 } B > B_c', recovers: '退回正常有阻费米液体或混合涡旋态', explanation: '超流动能或磁能超过库珀对凝聚能密度，拆散电子对恢复电阻。' },
      { limitExpr: 'V \\neq 0 \\text{（交流约瑟夫森）}', recovers: '频率-电压绝对标准 $f_J = 2eV/h \\approx 483.6\\,\\text{GHz/mV}$', explanation: '电压精准锁定宏观相位进动频率，成为现代国际电压基准与超导量子比特非线性电感核心。' }
    ],
    failureBoundary: {
      criterion: '强关联铜氧化物/铁基高温超导（$2\\Delta/(k_BT_c) \\sim 6\\text{--}10$）或强自旋涨落配对',
      breaksWhen: '常规弱耦合电声 BCS 理论预言麦克米兰极限 $T_c \\lesssim 40\\,\\text{K}$，无法解释常压下 $T_c > 130\\,\\text{K}$ 的非常规 $d$ 波铜基超导。',
      nextTheory: '莫特强关联电子系统（cnd-mott-spin）与粒子希格斯机制（prt-sm）'
    },
    selfCheckPrompt: '自检：DC SQUID（双约瑟夫森结超导环）的临界电流随外磁通周期振荡，其振荡周期为什么是 $h/(2e)$ 而不是电子干涉的 $h/e$？这一因子 $2$ 揭示了什么第一性原理事实？'
  },

  'cnd-topo': {
    tier: 'deep',
    domain: 'physics',
    essenceQuestion: '脏污杂质密布的二维半导体器件，其霍尔电导率为何竟能精准锁定在基本常数 $e^2/h$ 的整数倍、精度高达十亿分之一且对样品形状与缺陷完全免疫？',
    symmetry: {
      groupOrPrinciple: '二维电子气布里渊区环面 $T^2$ 上的贝里曲率拓扑不变量（TKNN 陈数）与时间反演对称性（$\\mathbb{Z}_2$ 拓扑绝缘体）',
      conservedQuantity: '整数陈数 $C_n \\in \\mathbb{Z}$ 与体-边对应保护的手性无背散射边缘通道数',
      noetherLink: '不同于朗道相变依赖对称性破缺，拓扑物态靠整数量子化陈数分类——只要体态能隙不闭合，任何微扰、杂质与几何扭曲都无法把整数跳变成非整数。'
    },
    actionOrLaw: {
      name: 'TKNN 霍尔电导拓扑公式与贝里曲率积分',
      latex: '\\sigma_{xy} = \\nu\\frac{e^2}{h}, \\qquad C_n = \\frac{1}{2\\pi}\\iint_{\\text{BZ}} \\Omega_n(\\vec{k})\\,d^2k \\in \\mathbb{Z}, \\qquad \\Omega_n(\\vec{k}) = \\nabla_{\\vec{k}}\\times\\langle u_{n\\vec{k}}|i\\nabla_{\\vec{k}}|u_{n\\vec{k}}\\rangle',
      variationalMeaning: '高斯-博内定理的量子动量空间版本：对封闭二维流形积分局域几何曲率必得 $2\\pi$ 的整数倍，锁定宏观输运电导。'
    },
    dimensions: {
      keyScales: [
        { symbol: 'R_K', meaning: '冯·克利青量子电阻常数 $h/e^2$', typicalOrder: '$25812.807\\,\\Omega$（国际电阻基准）' },
        { symbol: '\\ell_B', meaning: '磁长度 $\\sqrt{\\hbar/(eB)}$', typicalOrder: '$B = 10\\,\\text{T}$ 时约 $8.1\\,\\text{nm}$' }
      ],
      dimensionlessGroups: [
        { name: '朗道能级填充因子 $\\nu$', formula: '\\nu = \\frac{n_e h}{e B} = 2\\pi n_e \\ell_B^2', physicalMeaning: '电子密度与磁通量子密度之比；当费米能级落入局域态能隙时出现精确量子化平台 $\\sigma_{xy} = \\nu e^2/h$' },
        { name: '无序-回旋能隙比', formula: '\\frac{\\Gamma}{\\hbar\\omega_c}', physicalMeaning: '适度无序（$\\Gamma < \\hbar\\omega_c$）反而是形成宽量子化平台的关键（钉扎局域态），但过强无序闭合能隙摧毁平台' }
      ]
    },
    limits: [
      { limitExpr: 'B \\to 0 \\; (\\hbar\\omega_c \\ll k_BT \\text{ 或 } \\Gamma)', recovers: '经典德鲁德平滑霍尔关系 $\\sigma_{xy} \\propto n_e e / B$', explanation: '离散朗道能级模糊连成一片，量子化平台完全退化为经典连续直线。' },
      { limitExpr: '\\Gamma \\to 0 \\; (\\text{绝对洁净无杂质})', recovers: '平台宽度缩为零（仅离散点精确量子化）', explanation: '奇妙的反直觉事实：没有局域态储库钉扎费米能级时，反而看不到宽阔的霍尔平台！' }
    ],
    failureBoundary: {
      criterion: '强电子-电子库仑相互作用（$\\nu = 1/3, 2/5$ 分数量子霍尔态）或高温 $k_BT \\gtrsim \\hbar\\omega_c$',
      breaksWhen: '单电子陈数无法解释分数量子霍尔平台，强相互作用催生带分数电荷 $e/3$ 与任意子编织统计的拓扑序多体态。',
      nextTheory: '莫特强关联多体物理（cnd-mott-spin）与规范场拓扑（em-gauge）'
    },
    selfCheckPrompt: '自检：为什么样品边缘的手性量子霍尔通道在遇到杂质碰撞时几乎“零电阻”不发生背散射？（提示：同一边缘上只存在单向传播态，电子要掉头必须横穿绝缘体态跳到样品另一侧）'
  },

  'cnd-mott-spin': {
    tier: 'lite',
    domain: 'physics',
    essenceQuestion: '能带论斩钉截铁预言半满带必是良导体，为什么电子间剧烈的在位库仑排斥能把金属硬生生堵成绝缘体，又如何用电子自旋阀门操控宏观电阻？',
    symmetry: {
      groupOrPrinciple: '哈伯德模型 $SU(2)$ 自旋旋转对称与半满二分晶格粒子-空穴对称',
      conservedQuantity: '总电子数与总自旋角动量；反铁磁超交换锁定相邻格点自旋反平行序',
      noetherLink: '当 $U\\gg t$ 电荷自由度冻结，二阶虚跃迁通过泡利不相容原理自发导出海森堡反铁磁耦合 $J = 4t^2/U$。'
    },
    actionOrLaw: {
      name: '哈伯德强关联哈密顿量与二阶超交换海森堡模型',
      latex: 'H = -t\\sum_{\\langle i,j\\rangle,\\sigma}(c_{i\\sigma}^\\dagger c_{j\\sigma}+\\text{h.c.}) + U\\sum_i n_{i\\uparrow}n_{i\\downarrow}, \\qquad J = \\frac{4t^2}{U}',
      variationalMeaning: '凝聚态物理最核心的竞争范式：跃迁动能 $t$ 想让电子离域成金属，在位排斥 $U$ 想把每个格点钉死恰好一个电子成莫特绝缘体。'
    },
    dimensions: {
      keyScales: [
        { symbol: 'W \\sim zt', meaning: '电子动能带宽', typicalOrder: '过渡金属氧化物约 $1\\text{--}3\\,\\text{eV}$' },
        { symbol: 'U', meaning: '同格点双占据库仑排斥能', typicalOrder: '$3d$ 轨道约 $4\\text{--}10\\,\\text{eV}$' }
      ],
      dimensionlessGroups: [
        { name: '关联强度比 $U/t$', formula: '\\frac{U}{t}', physicalMeaning: '跨越临界值 $(U/t)_c$ 时能带撕裂为上下哈伯德带，触发莫特金属-绝缘体相变' },
        { name: '巨磁阻比 $\\mathrm{GMR}$', formula: '\\frac{R_{\\text{AP}} - R_{\\text{P}}}{R_{\\text{P}}}', physicalMeaning: '两铁磁层磁化夹角 $\\theta$ 旋转触发自旋相关散射剧变（$R(\\theta) = R_P + \\Delta R\\sin^2(\\theta/2)$）' }
      ]
    },
    limits: [
      { limitExpr: 'U / t \\to 0', recovers: '无相互作用紧束缚金属能带', explanation: '电子自由离域，退回标准布洛赫单粒子图像。' },
      { limitExpr: 'U / t \\gg 1 \\; (\\text{半满})', recovers: '莫特绝缘体与反铁磁海森堡自旋晶格（$J = 4t^2/U$）', explanation: '电荷激发打开莫特能隙 $\\sim U$，低能物理完全由自旋自由度主导。' }
    ],
    failureBoundary: {
      criterion: '二维掺杂哈伯德模型（高温超导赝能隙、奇异金属与自旋液体）',
      breaksWhen: '偏离半满掺杂后电荷与自旋强烈纠缠，微扰论与蒙特卡洛符号问题双双受阻，至今仍是凝聚态前沿核心难题。',
      nextTheory: '非常规超导机制（cnd-super）与重整化群非微扰方法（prt-qcd-rg）'
    },
    selfCheckPrompt: '自检：为何在强关联莫特绝缘体（$U \\gg t$）中，相邻格点电子自旋取反平行比取平行能量更低？（提示：泡利不相容原理只允许反平行电子发生虚跃迁共享格点，从而经二阶微扰降低能量 $-4t^2/U$）'
  },

  // ==================== 7. 粒子、核物理与场论 (5) ====================
  'prt-nuclear': {
    tier: 'lite',
    domain: 'physics',
    essenceQuestion: '为什么轻核聚变与重核裂变都能释放比化学反应高百万倍的能量，而“人造太阳”可控核聚变为何必须同时跨过温度、密度与约束时间的劳森三重门槛？',
    symmetry: {
      groupOrPrinciple: '强核力近似同位旋对称 $SU(2)_I$（质子与中子核力几乎相等）与重子数守恒',
      conservedQuantity: '核子数 $A$、电荷数 $Z$ 与爱因斯坦质能总守恒 $\\Delta E = \\Delta m\\,c^2$',
      noetherLink: '短程强核力（体积饱和项 $\\propto A$）与长程质子库仑排斥（$\\propto Z^2/A^{1/3}$）的竞争把每核子结合能峰值精确锁在铁-镍区（$A\\approx 56\\text{--}62$）。'
    },
    actionOrLaw: {
      name: '魏茨泽克半经验液滴质量公式与劳森聚变点火判据',
      latex: 'B(Z,A) = a_V A - a_S A^{2/3} - a_C \\frac{Z(Z-1)}{A^{1/3}} - a_A\\frac{(A-2Z)^2}{A} + \\delta, \\qquad n T \\tau_E \\ge 3\\times 10^{21}\\,\\text{keV}\\cdot\\text{s}\\cdot\\text{m}^{-3}',
      variationalMeaning: '核子间强作用饱和与库仑排斥的标度竞争决定了核素版图稳定谷；聚变点火要求 $\\alpha$ 粒子自加热压过韧致辐射与输运热损失。'
    },
    dimensions: {
      keyScales: [
        { symbol: 'r_0', meaning: '核子特征半径尺度', typicalOrder: '$1.2\\,\\text{fm} = 1.2\\times 10^{-15}\\,\\text{m}$（$R = r_0 A^{1/3}$）' },
        { symbol: 'B/A', meaning: '比结合能特征能标', typicalOrder: '约 $8\\,\\text{MeV/核子}$（约化学键 $1\\,\\text{eV}$ 的数百万倍）' }
      ],
      dimensionlessGroups: [
        { name: '聚变能量增益因子 $Q_{\\text{fus}}$', formula: 'Q_{\\text{fus}} = \\frac{P_{\\text{fus}}}{P_{\\text{aux}}}', physicalMeaning: '$Q=1$ 科学盈亏平衡；$Q\\ge 5$ 等离子体自加热主导；$Q\\to\\infty$ 实现自持燃烧点火' },
        { name: '裂变性参数 $Z^2/A$', formula: '\\frac{Z^2}{A}', physicalMeaning: '比较库仑排斥与核表面张力，当 $Z^2/A \\gtrsim 47$ 时重核自发瞬间裂变' }
      ]
    },
    limits: [
      { limitExpr: 'A \\to \\infty \\text{（无库仑力）}', recovers: '恒定核物质密度与饱和比结合能 $a_V \\approx 15.8\\,\\text{MeV}$', explanation: '短程核力只与最近邻相互作用，否则结合能将按 $A^2$ 增长导致核塌缩。' },
      { limitExpr: 'T \\ll E_{\\text{Coulomb}}', recovers: '伽莫夫量子隧穿峰决定聚变反应率', explanation: 'D-T 聚变只需 $15\\,\\text{keV}$ 而非经典库仑势垒 $400\\,\\text{keV}$，全靠量子隧穿打开窗口。' }
    ],
    failureBoundary: {
      criterion: '核壳层幻数结构或高能夸克-胶子自由度解禁闭（$E \\gtrsim 200\\,\\text{MeV}$）',
      breaksWhen: '液滴模型无法解释 $2,8,20,28,50,82,126$ 幻数核的额外稳定性（需迈耶-延森自旋轨道壳模型）；高能深度非弹性散射直接看到核子内部夸克与胶子。',
      nextTheory: '量子色动力学 QCD（prt-qcd-rg）与磁流体等离子体约束（ast-plasma）'
    },
    selfCheckPrompt: '自检：为什么重原子核（如 $^{238}\\text{U}$）里的中子数总是远多于质子数（$N/Z \\approx 1.59$），而轻核（如 $^{12}\\text{C}, ^{16}\\text{O}$）却几乎 $N=Z$？（提示：对比库仑项 $\\propto Z^2 A^{-1/3}$ 与对称能项 $\\propto (N-Z)^2/A$ 的标度）'
  },

  'prt-qft': {
    tier: 'deep',
    domain: 'physics',
    essenceQuestion: '狭义相对论与量子力学一旦联姻，为什么“粒子”必须退居二线成为量子场的激发波纹？而威尔逊有效场论（EFT）又凭什么让我们无需先破解普朗克尺度终极理论，就能在低能精准预言物理世界？',
    symmetry: {
      groupOrPrinciple: '庞加莱群表示分类（质量 $m$ 与自旋 $s$）、局域微观因果律 $[\\hat{\\phi}(x), \\hat{\\phi}(y)] = 0$（类空间隔）与有效场论对称性完备原则',
      conservedQuantity: '正则对易/反对易代数下的四维动量、规范荷、散射矩阵幺正性 $S^\\dagger S = \\mathbf{1}$ 与按低能对称性列举的算符基底',
      noetherLink: '场算符同时包含湮灭正粒子与产生反粒子两项，在类空间隔上精准抵消传播子守住因果律；在 EFT 框架下，对称性直接裁决拉氏量中允许出现哪些算符 $\\mathcal{O}_d$，未知紫外物理全部编码进有限个威尔逊系数 $c_d$。'
    },
    actionOrLaw: {
      name: '费曼路径积分量子化与威尔逊有效场论（EFT）算符展开',
      latex: 'Z[J] = \\int \\mathcal{D}\\phi\\,\\exp\\!\\left(\\frac{i}{\\hbar}\\int d^4x\\,[\\mathcal{L}_{\\text{eff}} + J\\phi]\\right), \\qquad \\mathcal{L}_{\\text{eff}} = \\mathcal{L}_{d\\le 4} + \\sum_{d>4}\\frac{c_d}{\\Lambda^{d-4}}\\mathcal{O}_d',
      variationalMeaning: '路径积分统一经典与量子（$S\\gg\\hbar$ 驻相凝结经典轨迹）；按四维质量量纲 $d$ 展开有效拉氏量，将算符分为相关（$d<4$）、边缘（$d=4$）与无关（$d>4$）三类，构成现代物理第一性原理的元语言。'
    },
    dimensions: {
      keyScales: [
        { symbol: '\\lambda_C', meaning: '电子康普顿波长 $\\hbar/(m_e c)$', typicalOrder: '$3.86\\times 10^{-13}\\,\\text{m}$（单粒子量子力学下限）' },
        { symbol: '\\Lambda', meaning: '有效场论紫外截断能标（新重自由度阈值）', typicalOrder: '费米弱理论 $\\sim M_W$，手征理论 $\\sim 1\\,\\text{GeV}$，引力 EFT $\\sim M_P$' },
        { symbol: '\\alpha_{\\text{EM}}', meaning: 'QED 微扰展开耦合常数', typicalOrder: '$\\approx 1/137$（保证费曼图按圈阶快速收敛至 12 位有效精度）' }
      ],
      dimensionlessGroups: [
        { name: 'EFT 幂次展开参数 $E/\\Lambda$', formula: '\\left(\\frac{E}{\\Lambda}\\right)^{d-4}', physicalMeaning: '控制维度 $d>4$ 无关算符对低能观测量之贡献：$E\\ll\\Lambda$ 时幂次压制，故低能自然解耦于高能细节' },
        { name: '微扰圈展开参数', formula: '\\frac{g^2}{16\\pi^2}', physicalMeaning: '每增加一个量子虚粒子圈图附带因子 $\\alpha/(4\\pi)$，决定微扰论是否可靠' },
        { name: '自然单位制作用量比', formula: '\\frac{S}{\\hbar}', physicalMeaning: '衡量量子涨落振幅强弱；$\\hbar\\to 0$ 驻相展开严格给出经典场方程' }
      ]
    },
    limits: [
      { limitExpr: 'E / \\Lambda \\to 0 \\; (\\text{低能解耦极限})', recovers: '阿佩尔奎斯特-卡拉佐内解耦定理与 $d\\le 4$ 可重整低能理论', explanation: '所有 $d>4$ 无关算符按 $(E/\\Lambda)^{d-4}\\to 0$ 自动退场，重自由度仅重整化少数低能耦合常数，解释了为何低能物理具备自洽可预测性。' },
      { limitExpr: '\\hbar \\to 0 \\; (\\text{树图极限})', recovers: '经典欧拉-拉格朗日场方程（麦克斯韦、克莱因-戈登、杨-米尔斯）', explanation: '费曼图中每多一个闭环即多一阶 $\\hbar$，经典场论恰好对应零圈树图近似。' },
      { limitExpr: 'E - mc^2 \\ll mc^2', recovers: '粒子数守恒的非相对论薛定谔方程', explanation: '能量远不足以激发 $2mc^2$ 正反粒子对时，反粒子自由度退耦，多体场论退化为固定粒子数波函数。' }
    ],
    failureBoundary: {
      criterion: 'E \\sim \\Lambda \\text{（EFT 截断）或强耦合 } g \\gtrsim 1 \\text{ 或普朗克能标引力 } [G_N]=M^{-2}',
      breaksWhen: '当探测能量逼近截断 $E\\sim\\Lambda$，所有 $d>4$ 无关算符同时达到 $O(1)$ 并破坏微扰幺正性，必须引入新重自由度实现 UV 完备；强耦合微扰级数发散需改用格点数值路径积分；引力耦合 $[G_N]=M^{-2}$ 在 $E\\ll M_P$ 仍是严格 EFT，但在 $E\\sim M_P$ 不可重整化。',
      nextTheory: '标准模型电弱 UV 完备（prt-sm）、QCD 重整化群（prt-qcd-rg）与黑洞量子引力边界（rel-bh-thermo）'
    },
    selfCheckPrompt: '自检：在四维时空（$\\hbar=c=1$）中，自由费米子动能项 $\\bar{\\psi}i\\gamma^\\mu\\partial_\\mu\\psi$ 的质量量纲为 $4$，由此推出 $[\\psi]=3/2$。据此计算四费米子算符 $(\\bar{\\psi}\\psi)^2$ 的质量量纲 $d$ 是多少？它的耦合常数为何必然带负质量量纲 $M^{-2}$ 并属于低能无关算符？'
  },

  'prt-sm': {
    tier: 'deep',
    domain: 'physics',
    essenceQuestion: '费米 $d=6$ 四费米子有效理论为何必然在 $300\\,\\text{GeV}$ 附近破坏幺正性？而规范对称性既要求玻色子无质量，希格斯机制又如何赋予 $W^\\pm, Z^0$ 质量并完成电弱 UV 完备？',
    symmetry: {
      groupOrPrinciple: '标准模型规范群 $SU(3)_C \\times SU(2)_L \\times U(1)_Y \\xrightarrow{\\langle\\Phi\\rangle = v/\\sqrt{2}} SU(3)_C \\times U(1)_{\\text{EM}}$',
      conservedQuantity: '破缺后残留的色荷与电荷绝对守恒（保胶子与光子零质量），3 个戈德斯通自由度被 $W^\\pm, Z^0$ 吸收成为纵向极化态',
      noetherLink: '拉氏量完整保留电弱规范对称，真空滑入墨西哥帽谷底（$v\\approx 246\\,\\text{GeV}$），在不破坏可重整性的前提下赋予 $W,Z$ 与费米子质量，并借希格斯交换抵消 $W_L W_L$ 散射高能发散。'
    },
    actionOrLaw: {
      name: '标准模型电弱希格斯拉氏量与费米 EFT 紫外匹配',
      latex: '\\mathcal{L}_{\\text{EW}} = -\\frac{1}{4}W^a_{\\mu\\nu}W^{a\\mu\\nu} - \\frac{1}{4}B_{\\mu\\nu}B^{\\mu\\nu} + |D_\\mu\\Phi|^2 - V(\\Phi) - \\mathcal{L}_{\\text{Yukawa}}, \\qquad \\frac{G_F}{\\sqrt{2}} = \\frac{g^2}{8M_W^2}',
      variationalMeaning: '在 $E\\ll M_W$ 积分掉 $W^\\pm$ 精确还原费米 $d=6$ 四费米子有效理论；反之，$W/Z$ 规范玻色子与 $125\\,\\text{GeV}$ 希格斯场共同实现了费米理论的教科书级 UV 完备。'
    },
    dimensions: {
      keyScales: [
        { symbol: 'v', meaning: '电弱真空期望值 $(\\sqrt{2}G_F)^{-1/2}$', typicalOrder: '$246.22\\,\\text{GeV}$' },
        { symbol: 'G_F^{-1/2}', meaning: '费米四费米子 $d=6$ EFT 幺正性截断能标', typicalOrder: '$\\approx 293\\,\\text{GeV}$（预示 $W/Z$ 与希格斯必然在此能标前现身）' },
        { symbol: 'm_H', meaning: '希格斯玻色子质量 $\\sqrt{2\\lambda}\\,v$', typicalOrder: '$125.25\\,\\text{GeV}/c^2$（2012 年 LHC 实测）' }
      ],
      dimensionlessGroups: [
        { name: '低能弱 EFT 展开参数 $G_F E^2$', formula: 'G_F E^2 \\sim \\left(\\frac{E}{300\\,\\text{GeV}}\\right)^2', physicalMeaning: '$E\\ll M_W$ 时四费米子 EFT 极精确；$E\\sim G_F^{-1/2}$ 时振幅逼近幺正性上限，新自由度必须出场' },
        { name: '温伯格弱混合角', formula: '\\sin^2\\theta_W = 1 - \\frac{M_W^2}{M_Z^2} \\approx 0.231', physicalMeaning: '决定中性弱流 $Z^0$ 与电磁光子 $\\gamma$ 如何由 $W^3, B$ 正交混合生成' },
        { name: '费米子汤川耦合 $y_f$', formula: 'y_f = \\frac{\\sqrt{2}m_f}{v}', physicalMeaning: '跨度达 6 个数量级（顶夸克 $y_t\\approx 1$，电子 $y_e\\approx 3\\times 10^{-6}$）' }
      ]
    },
    limits: [
      { limitExpr: 'E \\ll M_W \\approx 80.4\\,\\text{GeV}', recovers: '费米 $d=6$ 四费米子有效弱相互作用（$G_F/\\sqrt{2} = g^2/(8M_W^2)$）', explanation: '在低能 $\\beta$ 衰变与 $\\mu$ 衰变中积分掉重 $W$ 玻色子，规范传播子坍缩为极短程四费米子点接触算符。' },
      { limitExpr: 'm_H \\to \\infty \\; (\\text{无希格斯极限})', recovers: '纵向规范玻色子 $W_L W_L$ 散射在 $\\Lambda\\sim 4\\pi v \\sim 1\\,\\text{TeV}$ 破坏幺正性', explanation: '即便已有 $W/Z$ 玻色子，若缺少轻希格斯标量抵消项，电弱理论仍是非可重整 EFT，必然在 $\\text{TeV}$ 能标出现新物理。' },
      { limitExpr: 'T \\gg v \\; (\\text{早期宇宙} < 10^{-11}\\,\\text{s})', recovers: '电弱对称性完全恢复（$\\mu_{\\text{eff}}^2(T) > 0$）', explanation: '高温热势把墨西哥草帽压回单谷碗底，$W, Z$ 与夸克轻子全部退化为无质量粒子。' }
    ],
    failureBoundary: {
      criterion: 'E \\sim \\Lambda_{\\text{NP}} \\text{（SMEFT 高维算符）或 } E \\sim M_P \\approx 1.22\\times 10^{19}\\,\\text{GeV}',
      breaksWhen: '标准模型本身也极可能是更高能标理论的低能有效场论（SMEFT）：它尚未解释暗物质、非零中微子质量、重子不对称、希格斯质量的等级问题，也未纳入普朗克能标量子引力。',
      nextTheory: '对称破缺与中微子振荡（prt-sym）、QCD 重整化群（prt-qcd-rg）与量子引力边界（rel-bh-thermo）'
    },
    selfCheckPrompt: '自检：费米常数 $G_F \\approx 1.166\\times 10^{-5}\\,\\text{GeV}^{-2}$ 仅凭量纲分析就能算出弱作用新物理的能标上限 $E_{\\max}\\sim G_F^{-1/2}\\approx 293\\,\\text{GeV}$。请对比实测 $M_W\\approx 80.4\\,\\text{GeV}$ 与 $m_H\\approx 125\\,\\text{GeV}$，体会为何 EFT 的幺正性边界能提前数十年精准锁定新粒子质量窗口！'
  },

  'prt-sym': {
    tier: 'lite',
    domain: 'physics',
    essenceQuestion: '电磁力、强力与引力都完美区分不了镜子里的左右世界，为何唯独弱相互作用撕破宇称守恒、且中微子竟然能在飞行途中自发变换身份？',
    symmetry: {
      groupOrPrinciple: '分立时空对称 $\\mathcal{C}$（电荷共轭）、$\\mathcal{P}$（空间反演）、$\\mathcal{T}$（时间反演）与联合 $\\mathcal{CPT}$ 定理',
      conservedQuantity: '任何局域洛伦兹不变厄米量子场论严格守恒联合 $\\mathcal{CPT}$（正反粒子质量与寿命绝对相等），而弱作用最大破缺 $\\mathcal{P}$ 与 $\\mathcal{C}$',
      noetherLink: '吴健雄 $^{60}\\text{Co}$ 实验证明弱相互作用只耦合左手费米子与右手反费米子；中微子味本征态与质量本征态不重合，引发量子相位拍频振荡。'
    },
    actionOrLaw: {
      name: '两味中微子量子振荡公式与 $^{60}\\text{Co}$ 宇称不对称分布',
      latex: 'P(\\nu_\\alpha\\to\\nu_\\beta) = \\sin^2(2\\theta)\\sin^2\\!\\left(\\frac{1.267\\,\\Delta m^2\\,[\\text{eV}^2]\\,L\\,[\\text{km}]}{E\\,[\\text{GeV}]}\\right), \\qquad I(\\theta) \\propto 1 + \\alpha\\frac{\\langle\\vec{J}\\rangle\\cdot\\vec{p}_e}{J E_e}',
      variationalMeaning: '极矢量 $\\vec{p}_e$（宇称奇）与轴矢量 $\\vec{J}$（宇称偶）点乘得出赝标量，只要实验测到非零前后不对称系数 $\\alpha\\approx -1$ 即铁证宇称破缺。'
    },
    dimensions: {
      keyScales: [
        { symbol: '\\Delta m^2_{32}', meaning: '大气中微子质量平方差', typicalOrder: '$2.5\\times 10^{-3}\\,\\text{eV}^2$' },
        { symbol: 'L_{\\text{osc}}', meaning: '中微子振荡周期长度 $4\\pi E / \\Delta m^2$', typicalOrder: '$1\\,\\text{GeV}$ 大气中微子约 $1000\\,\\text{km}$' }
      ],
      dimensionlessGroups: [
        { name: '中微子振荡相位', formula: '\\Phi_{\\text{osc}} = \\frac{\\Delta m^2 L}{4\\hbar c E}', physicalMeaning: '$\\Phi_{\\text{osc}} = \\pi/2$ 处味转换概率达到首峰 $\\sin^2(2\\theta)$' },
        { name: '钴-60 核自旋极化率', formula: '\\frac{\\mu_N B}{k_B T}', physicalMeaning: '必须将样品冷却至 $T\\sim 0.01\\,\\text{K}$ 极低温才能让核磁矩高度对齐显现宇称不对称' }
      ]
    },
    limits: [
      { limitExpr: '\\Delta m^2 \\to 0 \\text{（无质量中微子）}', recovers: '振荡彻底消失 $P(\\nu_\\alpha\\to\\nu_\\beta) \\equiv 0$', explanation: '标准模型最初假定中微子零质量，中微子振荡实验是第一个确凿的超出标准模型新物理证据！' },
      { limitExpr: 'T \\gg 0.1\\,\\text{K}', recovers: '热扰动抹平 $^{60}\\text{Co}$ 核极化 $\\langle\\vec{J}\\rangle\\to 0$', explanation: '电子辐射变为各向同性，宏观上掩盖了微观弱相互作用的宇称破缺。' }
    ],
    failureBoundary: {
      criterion: '宇宙重子数不对称（萨哈罗夫条件）与中微子马约拉纳属性检验',
      breaksWhen: '标准模型夸克 CKM 矩阵的 CP 破缺量级比解释宇宙正物质盈余所需小约 $10^{10}$ 倍，亟待轻子区 CP 破缺与无中微子双 $\\beta$ 衰变给出答案。',
      nextTheory: '标准模型规范架构（prt-sm）与宇宙学演化（ast-cosmo）'
    },
    selfCheckPrompt: '自检：在吴健雄 $^{60}\\text{Co}$ 实验中，为什么要千方百计用绝热去磁把放射源冷到 $0.01\\,\\text{K}$？室温下直接测不行吗？'
  },

  'prt-qcd-rg': {
    tier: 'deep',
    domain: 'physics',
    essenceQuestion: '强核力为何在高能极近处几乎自由（渐近自由）、拉开时却被永久禁闭？而当能标跌破 $\\Lambda_{\\text{QCD}}$ 后，重整化群流与有效场论又如何完成从夸克-胶子到 $\\pi$ 介子与核子的自由度切换？',
    symmetry: {
      groupOrPrinciple: '非阿贝尔色规范群 $SU(3)_C$、重整化群标度流 $\\mu\\frac{\\partial g}{\\partial \\mu} = \\beta(g)$ 与低能近似手征对称破缺 $SU(2)_L\\times SU(2)_R\\to SU(2)_V$',
      conservedQuantity: '色单态白化约束（自由强子总色荷为零）、重整化群不变量 $\\Lambda_{\\text{QCD}}$ 与低能赝戈德斯通 $\\pi$ 介子流代数',
      noetherLink: '非阿贝尔 $SU(3)_C$ 的 8 种胶子自身带色荷导致反屏蔽（$\\beta<0$）；低能强耦合触发夸克凝聚 $\\langle\\bar{q}q\\rangle\\neq 0$ 自发破缺手征对称性，生成轻 $\\pi$ 介子作为低能手征有效场论的主角。'
    },
    actionOrLaw: {
      name: 'QCD 一圈跑动耦合、康奈尔禁闭势与低能手征有效拉氏量',
      latex: '\\alpha_s(Q^2) = \\frac{12\\pi}{(33 - 2n_f)\\ln(Q^2/\\Lambda_{\\text{QCD}}^2)}, \\qquad V_{q\\bar{q}}(r) = -\\frac{4\\alpha_s}{3r} + \\sigma r, \\qquad \\mathcal{L}_{\\chi\\text{PT}} = \\frac{f_\\pi^2}{4}\\operatorname{Tr}(\\partial_\\mu U^\\dagger \\partial^\\mu U) + \\cdots',
      variationalMeaning: '无质量经典 QCD 通过量子维度蜕变生出强子标度 $\\Lambda_{\\text{QCD}}\\approx 210\\,\\text{MeV}$；跨过重味阈值与手征截断 $\\Lambda_\\chi\\approx 4\\pi f_\\pi\\sim 1\\,\\text{GeV}$ 的 EFT 标度匹配，使微扰夸克-胶子与低能核力无缝衔接。'
    },
    dimensions: {
      keyScales: [
        { symbol: '\\Lambda_{\\text{QCD}}', meaning: '强相互作用非微扰特征能标', typicalOrder: '$\\approx 200\\text{--}250\\,\\text{MeV}$（对应距离 $\\hbar c/\\Lambda_{\\text{QCD}} \\approx 1\\,\\text{fm}$）' },
        { symbol: '\\Lambda_\\chi \\approx 4\\pi f_\\pi', meaning: '低能手征有效场论（$\\chi\\text{EFT}$）截断能标', typicalOrder: '$f_\\pi\\approx 92.4\\,\\text{MeV} \\implies \\Lambda_\\chi \\approx 1.16\\,\\text{GeV}$' },
        { symbol: '\\sigma', meaning: 'QCD 色通量管弦张力', typicalOrder: '$\\approx 0.9\\,\\text{GeV/fm} \\approx 14\\,\\text{吨力}$' }
      ],
      dimensionlessGroups: [
        { name: '跑动强耦合常数 $\\alpha_s(Q)$', formula: '\\alpha_s(M_Z) \\approx 0.118', physicalMeaning: '$Q\\gg\\Lambda_{\\text{QCD}}$ 时 $\\alpha_s\\ll 1$ 渐近自由可微扰计算；$Q\\sim\\Lambda_{\\text{QCD}}$ 时 $\\alpha_s\\sim 1$ 强耦合禁闭' },
        { name: '手征 EFT 动量展开参数', formula: '\\frac{p}{\\Lambda_\\chi} = \\frac{p}{4\\pi f_\\pi}', physicalMeaning: '在核物理低能区 $p\\ll 1\\,\\text{GeV}$ 时按 $(p/\\Lambda_\\chi)^n$ 严格收敛，无需用微扰胶子计算核力' },
        { name: '重整化群贝塔系数 $b_0$', formula: 'b_0 = \\frac{33 - 2n_f}{12\\pi}', physicalMeaning: '因为 $n_f = 6 < 16.5$ 故 $b_0 > 0$（$\\beta < 0$），保证胶子反屏蔽压倒夸克屏蔽' }
      ]
    },
    limits: [
      { limitExpr: 'Q \\to \\infty \\; (r \\to 0)', recovers: '渐近自由（$\\alpha_s \\to 0$，夸克如自由点粒子）', explanation: '高能对撞机深部非弹性散射中夸克与胶子几乎无相互作用，微扰 QCD 极其精确。' },
      { limitExpr: 'Q \\ll \\Lambda_\\chi \\sim 1\\,\\text{GeV}', recovers: '低能手征有效场论（$\\pi$ 介子与核子自由度接管）', explanation: '夸克胶子被永久禁闭在强子内部，重整化群流通过 EFT 自由度切换过渡为 $\\pi$ 介子交换与核子短程接触算符。' },
      { limitExpr: 'r \\gtrsim 1\\,\\text{fm}', recovers: '线性弦张力禁闭与色通量管断裂生新介子', explanation: '拉开夸克所需能量 $\\sigma r$ 很快超过 $2m_q c^2$，从真空拉出一对新正反夸克，永不可能孤立出单个自由夸克。' }
    ],
    failureBoundary: {
      criterion: 'Q \\lesssim 1\\,\\text{GeV} \\text{（微扰朗道极点崩溃）或 } T \\gtrsim 160\\,\\text{MeV} \\text{（QGP 退禁闭）}',
      breaksWhen: '一圈微扰公式在 $Q\\to\\Lambda_{\\text{QCD}}$ 发散标志着夸克-胶子微扰描述失效，必须切换至非微扰格点 QCD 或低能手征有效场论（$\\chi\\text{EFT}$）；而在 $T \\gtrsim 160\\,\\text{MeV}$ 极端高温下手征对称性恢复、强子熔化为退禁闭夸克-胶子等离子体。',
      nextTheory: '早期宇宙相变演化（ast-cosmo）、有效场论总纲（prt-qft）与核结合能（prt-nuclear）'
    },
    selfCheckPrompt: '自检：质子由两个上夸克和一个下夸克组成，三个价夸克的希格斯静止质量加起来仅约 $9\\,\\text{MeV}$，只占质子总质量 $938\\,\\text{MeV}$ 的 $1\\%$！那么你身体 99% 的质量到底来自哪里？而我们在计算原子核中两个质子间的核力时，为何改用 $\\pi$ 介子与核子的手征有效场论而非直接画夸克胶子费曼图？'
  },

  // ==================== 8. 天体、宇宙、流体与非线性 (5) ====================
  'ast-fluid': {
    tier: 'deep',
    domain: 'physics',
    essenceQuestion: '同一个纳维-斯托克斯方程既描写蜂蜜的丝滑层流，又主宰雷暴云与飞机尾翼狂暴的多尺度湍流——究竟是哪一个无量纲比值拨动了层流到湍流的命运开关？',
    symmetry: {
      groupOrPrinciple: '流体质点重标记对称性（导出开尔文环量定理）与全惯性区标度自相似对称（柯尔莫哥洛夫 $k^{-5/3}$ 级串）',
      conservedQuantity: '质量连续性、动量通量守恒；无黏正压流体中沿闭合物质环的环量 $\\Gamma = \\oint \\vec{v}\\cdot d\\vec{l}$ 严格守恒',
      noetherLink: '流体粒子重标记的无穷维微分同胚对称性通过诺特定理直接锁定理想流体的环量守恒与涡量冻结定理。'
    },
    actionOrLaw: {
      name: '不可压缩纳维-斯托克斯方程与库塔-茹科夫斯基升力律',
      latex: '\\rho\\left(\\frac{\\partial\\vec{v}}{\\partial t} + (\\vec{v}\\cdot\\nabla)\\vec{v}\\right) = -\\nabla P + \\mu\\nabla^2\\vec{v}, \\qquad L\' = \\rho v_\\infty \\Gamma',
      variationalMeaning: '非线性对流惯性项 $(\\vec{v}\\cdot\\nabla)\\vec{v}$ 负责把大尺度涡旋撕裂向小尺度串级，黏性扩散项 $\\mu\\nabla^2\\vec{v}$ 在最小尺度将其耗散为热。'
    },
    dimensions: {
      keyScales: [
        { symbol: '\\eta_K', meaning: '柯尔莫哥洛夫最小耗散涡尺度 $(\\nu^3/\\varepsilon)^{1/4}$', typicalOrder: '大气湍流约 $1\\,\\text{mm}$（跨越 $10^6$ 倍尺度的级串）' },
        { symbol: 'E(k)', meaning: '湍流惯性区能谱密度 $C_K \\varepsilon^{2/3} k^{-5/3}$', typicalOrder: '纯由量纲分析唯一锁定的 $-5/3$ 普适幂律' }
      ],
      dimensionlessGroups: [
        { name: '雷诺数 $\\mathrm{Re}$', formula: '\\mathrm{Re} = \\frac{\\rho v L}{\\mu} = \\frac{v L}{\\nu}', physicalMeaning: '惯性对流力与黏性摩擦力的比值：$\\mathrm{Re}\\ll 1$ 斯托克斯蠕动流；$\\mathrm{Re}\\gg 10^4$ 湍流级串与薄边界层主导' },
        { name: '马赫数 $\\mathrm{Ma}$', formula: '\\mathrm{Ma} = \\frac{v}{c_s}', physicalMeaning: '$\\mathrm{Ma} < 0.3$ 不可压缩近似精确；$\\mathrm{Ma} > 1$ 触发激波间断与可压缩热力学耦合' }
      ]
    },
    limits: [
      { limitExpr: '\\mathrm{Re} \\to \\infty \\; (\\mu \\to 0)', recovers: '欧拉理想流体与伯努利方程 $P + \\frac{1}{2}\\rho v^2 = \\text{const}$', explanation: '奇异摄动警告：直接置 $\\mu=0$ 会得出无阻力的达朗贝尔佯谬！真实高雷诺数流体总在物面保留极薄黏性边界层（$\\delta\\sim L/\\sqrt{\\mathrm{Re}}$），正是边界层库塔条件才造出环量升力。' },
      { limitExpr: '\\mathrm{Re} \\to 0', recovers: '线性时间可逆的斯托克斯蠕动流 $\\nabla P = \\mu\\nabla^2\\vec{v}$', explanation: '惯性项消失，细菌游泳无法靠往复划水前进（扇贝定理），必须靠螺旋鞭毛打破时间反演对称。' }
    ],
    failureBoundary: {
      criterion: '\\mathrm{Kn} = \\lambda_{\\text{mfp}}/L \\gtrsim 0.01 \\text{（稀薄气体）或 三维 NS 光滑解存在性未决}',
      breaksWhen: '克努森数较大（如高空大气、微流控）时连续介质假设崩溃，需回退玻尔兹曼分子动理论；数学上三维不可压缩 NS 方程是否永不产生有限时间奇点仍是千禧年百万美元难题。',
      nextTheory: '磁流体等离子体（ast-plasma）与非线性孤子自组织（ast-nonlinear）'
    },
    selfCheckPrompt: '自检：仅用能量耗散率 $[\\varepsilon] = L^2 T^{-3}$ 和波数 $[k] = L^{-1}$ 做量纲分析，验证为何三维湍流惯性区能谱 $E(k)$（量纲 $L^3 T^{-2}$）必然唯一标度为 $\\varepsilon^{2/3} k^{-5/3}$！'
  },

  'ast-stellar': {
    tier: 'deep',
    domain: 'physics',
    essenceQuestion: '核燃料彻底燃尽、冰冷死去的白矮星，究竟靠什么力量对抗毁灭性引力坍缩？又为何一旦质量越过 $1.44\\,M_\\odot$ 就必然崩塌引爆超新星？',
    symmetry: {
      groupOrPrinciple: '球对称自引力势 + 电子费米子全同交换反对称性（泡利不相容原理）',
      conservedQuantity: '流体静力平衡总能量极值与零温简并电子相空间密度上限（每体积元 $h^3$ 至多 2 电子）',
      noetherLink: '泡利排斥把被压缩的电子强行推向高费米动量 $p_F \\propto n_e^{1/3}$，产生与温度无关的宏观量子简并压——宏观天体命运直接由微观 $\\hbar$ 掌舵！'
    },
    actionOrLaw: {
      name: '白矮星总能量变分极小与钱德拉塞卡质量标度律',
      latex: 'E(R) = E_{\\text{Fermi}}(R) - \\alpha_g\\frac{GM^2}{R}, \\qquad \\frac{dE}{dR} = 0, \\qquad M_{\\text{Ch}} \\approx \\frac{\\omega_3^0}{\\mu_e^2}\\left(\\frac{\\hbar c}{G}\\right)^{3/2}\\frac{1}{m_p^2} \\approx 1.44\\,M_\\odot',
      variationalMeaning: '非相对论区 $E_{\\text{Fermi}}\\propto R^{-2}$ 总能压过引力 $-R^{-1}$ 存在稳定平衡；极端相对论区 $E_{\\text{Fermi}}\\propto R^{-1}$ 与引力同幂次，失去半径调节余地，瞬间锁死绝对质量上限！'
    },
    dimensions: {
      keyScales: [
        { symbol: 'M_{\\text{Ch}}', meaning: '钱德拉塞卡极限质量（由 $\\hbar, c, G, m_p$ 唯一组合）', typicalOrder: '$\\approx 1.44\\,M_\\odot \\approx 2.86\\times 10^{30}\\,\\text{kg}$（$\\mu_e = 2$）' },
        { symbol: 'R_{\\text{WD}}', meaning: '典型白矮星半径', typicalOrder: '约 $6000\\,\\text{km}$（太阳质量塞进地球大小，密度 $10^9\\,\\text{kg/m}^3$）' }
      ],
      dimensionlessGroups: [
        { name: '电子费米相对论因子 $x_F$', formula: 'x_F = \\frac{p_F}{m_e c}', physicalMeaning: '$x_F\\ll 1$ 非相对论稳定区（$P\\propto\\rho^{5/3}$）；$x_F\\gg 1$ 极端相对论临界区（$P\\propto\\rho^{4/3}$）' },
        { name: '无量纲质量比 $M/M_{\\text{Ch}}$', formula: '\\frac{M}{M_{\\text{Ch}}}', physicalMeaning: '趋近 $1$ 时白矮星半径急剧塌缩归零，引发碳氧热核失控（Ia 型超新星标准烛光）或电子俘获坍缩' }
      ]
    },
    limits: [
      { limitExpr: 'x_F \\ll 1 \\; (c \\to \\infty)', recovers: '非相对论质径标度 $R \\propto M^{-1/3}$ 且 $M_{\\text{Ch}} \\to \\infty$', explanation: '质量越大白矮星反而越紧凑！关闭狭义相对论后绝不会有质量上限，宇宙将失去 Ia 型超新星标准烛光。' },
      { limitExpr: '\\hbar \\to 0 \\text{（关闭泡利简并压）}', recovers: '零温冷天体无任何平衡半径，引力瞬间坍缩成奇点', explanation: '没有量子力学支撑，任何冷物质都无法抵挡自引力挤压。' }
    ],
    failureBoundary: {
      criterion: 'M > M_{\\text{Ch}} \\text{（电子俘获逆 }\\beta\\text{ 衰变）或 } r_s/R \\gtrsim 0.3 \\text{（广义相对论强引力）}',
      breaksWhen: '电子费米能超标后质子与电子压合生成中子，转为中子简并压与强核力支撑的中子星；中子星必须改用广义相对论 TOV 方程，上限约 $2.1\\text{--}2.3\\,M_\\odot$（奥本海默-沃尔科夫极限），再重则彻底坍缩为黑洞。',
      nextTheory: '广义相对论史瓦西黑洞（rel-gr）与量子统计费米海（thm-qstat）'
    },
    selfCheckPrompt: '自检：神奇的钱德拉塞卡质量公式 $M_{\\text{Ch}} \\sim (\\hbar c/G)^{3/2} m_p^{-2}$ 中竟然完全不含电子质量 $m_e$！为什么提供简并压的是电子，最终质量上限公式里却只出现质子质量 $m_p$？（提示：极端相对论电子动能 $E\\approx p_F c$ 与 $m_e$ 无关，而引力质量全由重子 $m_p$ 贡献）'
  },

  'ast-cosmo': {
    tier: 'deep',
    domain: 'physics',
    essenceQuestion: '宇宙膨胀并非星系在空荡空间里的爆炸飞散，而是时空度规本身的拉伸——决定宇宙加速膨胀、永久减速还是最终大挤压的究竟是哪些组分比例？',
    symmetry: {
      groupOrPrinciple: '宇宙学原理（大尺度空间均匀性与各向同性：FLRW 极大对称三维空间切片）',
      conservedQuantity: '宇宙流体协变能动守恒 $\\dot{\\rho} + 3H(\\rho + P/c^2) = 0$（注意：膨胀时空无全局时间平移 Killing 矢量，光子红移能量不守恒！）',
      noetherLink: '极大空间对称性把 10 个复杂的爱因斯坦非线性偏微分方程压缩成仅含单一尺度因子 $a(t)$ 的两条弗里德曼常微分方程。'
    },
    actionOrLaw: {
      name: '弗里德曼动力学方程与状态方程标度律',
      latex: 'H^2 = \\left(\\frac{\\dot{a}}{a}\\right)^2 = H_0^2\\left(\\Omega_r a^{-4} + \\Omega_m a^{-3} + \\Omega_k a^{-2} + \\Omega_\\Lambda\\right), \\qquad \\frac{\\ddot{a}}{a} = -\\frac{4\\pi G}{3}\\left(\\rho + \\frac{3P}{c^2}\\right) + \\frac{\\Lambda c^2}{3}',
      variationalMeaning: '压强 $P$ 在广义相对论中同样是引力源：只有当状态方程 $w = P/(\\rho c^2) < -1/3$（如暗能量 $w=-1$）时，才会产生宏观排斥加速膨胀！'
    },
    dimensions: {
      keyScales: [
        { symbol: 'H_0^{-1}', meaning: '哈勃特征宇宙年龄尺度', typicalOrder: '$H_0 \\approx 67\\text{--}73\\,\\text{km/(s}\\cdot\\text{Mpc)} \\implies H_0^{-1} \\approx 14\\,\\text{Gyr}$' },
        { symbol: '\\rho_c', meaning: '宇宙平坦临界密度 $3H_0^2/(8\\pi G)$', typicalOrder: '$\\approx 9\\times 10^{-27}\\,\\text{kg/m}^3$（约每立方米 5 个质子！）' }
      ],
      dimensionlessGroups: [
        { name: '宇宙组分密度参数 $\\Omega_i$', formula: '\\Omega_m \\approx 0.31, \\quad \\Omega_\\Lambda \\approx 0.69, \\quad \\Omega_r \\approx 9\\times 10^{-5}', physicalMeaning: '总密度 $\\Omega_{\\text{tot}} = 1.000\\pm 0.002$ 显示空间极度平坦；不同时代各组分按 $a^{-4}, a^{-3}, a^0$ 轮流接管统治权' },
        { name: '宇宙学红移 $z$', formula: '1 + z = \\frac{a_0}{a(t)}', physicalMeaning: 'CMB 退耦红移 $z\\approx 1100$（温度由 $3000\\,\\text{K}$ 拉伸冷却至今日 $2.725\\,\\text{K}$）' }
      ]
    },
    limits: [
      { limitExpr: '\\Omega_\\Lambda = 0, \\; \\Omega_m = 1 \\; (\\text{爱因斯坦-德西特宇宙})', recovers: '永恒减速膨胀 $a(t) \\propto t^{2/3}$，宇宙年龄 $t_0 = \\frac{2}{3}H_0^{-1} \\approx 9.3\\,\\text{Gyr}$', explanation: '关闭暗能量后膨胀必然一直减速，且算出的宇宙年龄甚至比银河系最古老球状星团还年轻，直接与观测矛盾。' },
      { limitExpr: 'a \\to \\infty \\; (\\Omega_\\Lambda > 0)', recovers: '德西特指数加速膨胀 $a(t) \\propto e^{H_\\Lambda t}$', explanation: '物质密度按 $a^{-3}$ 稀释殆尽，常数真空能 $\\Lambda$ 独霸宇宙，遥远星系终将滑出未来视界。' },
      { limitExpr: 'a \\ll 10^{-4} \\; (\\text{极早期})', recovers: '辐射主导时代 $a(t) \\propto t^{1/2}$', explanation: '光子既因体积稀释 $a^{-3}$ 又因波长拉长红移再降 $a^{-1}$，共按 $a^{-4}$ 标度，故极早期必然由辐射主导。' }
    ],
    failureBoundary: {
      criterion: 't \\lesssim t_P \\approx 5.4\\times 10^{-44}\\,\\text{s} \\text{（初始大爆炸奇点）、暗能量本质与哈勃张力}',
      breaksWhen: '极早期极高曲率触发量子引力效应并需暴胀场解释平坦性与视界问题；量子场论估算的真空零点能比观测 $\\Lambda$ 大 $10^{120}$ 倍，构成当代物理学最深悬案。',
      nextTheory: '广义相对论（rel-gr）与标准模型对称破缺（prt-sm）'
    },
    selfCheckPrompt: '自检：为什么宇宙辐射能量密度随尺度因子按 $\\rho_r \\propto a^{-4}$ 衰减，而普通非相对论物质密度只按 $\\rho_m \\propto a^{-3}$ 衰减？多出来的那一个 $a^{-1}$ 因子去哪了？'
  },

  'ast-plasma': {
    tier: 'lite',
    domain: 'physics',
    essenceQuestion: '炽热等离子体无法用任何实体器壁盛放，磁场如何凭借磁冻效应和磁镜绝热不变量把上亿度电离气体悬空锁在真空中？',
    symmetry: {
      groupOrPrinciple: '理想磁流体磁通冻结（阿尔文定理）与缓慢变化磁场中的周期回旋绝热不变性',
      conservedQuantity: '第一绝热不变量（磁矩 $\\mu = \\frac{mv_\\perp^2}{2B} = \\text{const}$）与穿过随动流体回路的磁通量 $\\Phi_B$',
      noetherLink: '当粒子回旋周期远小于磁场变化尺度时，作用量积分 $J = \\oint p_\\perp dq_\\perp \\propto \\mu$ 成为绝热不变量，迫使进入强场区的粒子横向动能激增、纵向速度归零并被反射。'
    },
    actionOrLaw: {
      name: '磁流体感应方程、阿尔文波速与磁镜损失锥条件',
      latex: '\\frac{\\partial\\vec{B}}{\\partial t} = \\nabla\\times(\\vec{v}\\times\\vec{B}) + \\eta\\nabla^2\\vec{B}, \\qquad v_A = \\frac{B}{\\sqrt{\\mu_0\\rho}}, \\qquad \\sin^2\\alpha_c = \\frac{B_{\\min}}{B_{\\max}} = \\frac{1}{R_m}',
      variationalMeaning: '磁力线在导电等离子体中宛如绷紧的弹性琴弦，磁张力 $B^2/\\mu_0$ 与等离子体质量密度 $\\rho$ 平衡生出横波——阿尔文波。'
    },
    dimensions: {
      keyScales: [
        { symbol: 'r_L', meaning: '拉莫尔回旋半径 $m v_\\perp / (|q| B)$', typicalOrder: '聚变堆 $10\\,\\text{keV}$ 氘离子在 $5\\,\\text{T}$ 下约 $4\\,\\text{mm}$' },
        { symbol: '\\lambda_D', meaning: '德拜屏蔽长度 $\\sqrt{\\varepsilon_0 k_BT/(n e^2)}$', typicalOrder: '托卡马克芯部约 $0.1\\,\\text{mm}$（远小于装置尺寸，保准电中性）' }
      ],
      dimensionlessGroups: [
        { name: '磁雷诺数 $\\mathrm{Rm}$', formula: '\\mathrm{Rm} = \\frac{v L}{\\eta}', physicalMeaning: '$\\mathrm{Rm}\\gg 1$ 时磁力线完全冻结于等离子体流；局部电流片内 $\\mathrm{Rm}$ 下降触发磁重联爆发耀斑' },
        { name: '等离子体比压 $\\beta_p$', formula: '\\beta_p = \\frac{2\\mu_0 n k_B T}{B^2}', physicalMeaning: '热压与磁压之比；聚变托卡马克须满足 $\\beta_p$ 稳定上限（通常仅数个百分点）' }
      ]
    },
    limits: [
      { limitExpr: '\\eta \\to 0 \\; (\\mathrm{Rm}\\to\\infty)', recovers: '理想 MHD 磁通冻结与无耗散阿尔文波', explanation: '磁力线无法断开重联，被迫随导电等离子体一起拉伸扭曲。' },
      { limitExpr: 'R_m = B_{\\max}/B_{\\min} \\to 1', recovers: '均匀磁场无磁镜反射（损失锥角 $\\alpha_c \\to 90^\\circ$）', explanation: '无磁场梯度则磁镜力 $-\\mu\\nabla B = 0$，所有带电粒子直接沿磁力线逃逸。' }
    ],
    failureBoundary: {
      criterion: 'r_L \\sim L \\text{（动理学效应）或 磁重联撕裂模/双流体霍尔项}',
      breaksWhen: '当回旋半径逼近磁场梯度尺度、或发生太阳耀斑快速磁重联时，单流体理想 MHD 失效，必须启用弗拉索夫动理学方程与无碰撞电子惯性项。',
      nextTheory: '核聚变劳森点火判据（prt-nuclear）与流体纳维-斯托克斯湍流（ast-fluid）'
    },
    selfCheckPrompt: '自检：在地球范艾伦辐射带（天然巨型磁镜）中，为何投掷角 $\\alpha$ 过小（几乎平行磁力线飞向两极）的高能太阳风粒子无法被磁镜反弹，反而坠入极区大气点亮极光？'
  },

  'ast-nonlinear': {
    tier: 'lite',
    domain: 'physics',
    essenceQuestion: '非线性波陡化和线性色散各自都会摧毁波包形状，为何两股破坏力量精准抵消竟能炼出碰撞后毫发无损的孤立子？而原本起抹平作用的扩散又如何能无中生有长出斑马条纹？',
    symmetry: {
      groupOrPrinciple: 'KdV 方程的无穷多个高阶守恒律（反散射完全可积性）与图灵体系空间均匀态平移对称性的扩散驱动破缺',
      conservedQuantity: 'KdV 质量 $\\int u\\,dx$、动量 $\\int u^2\\,dx$ 及无穷阶哈密顿不变量（保护孤立子碰撞后形状速度严格复原，仅留相移）',
      noetherLink: '拉克斯对（Lax Pair）结构把非线性 KdV 方程映射到线性薛定谔散射问题，束缚态本征值永不随时间变化，从而赋予孤立子粒子般的永生性。'
    },
    actionOrLaw: {
      name: 'KdV 孤立子方程与图灵反应-扩散双组分方程',
      latex: 'u_t + 6u u_x + u_{xxx} = 0 \\implies u = 2\\kappa^2\\operatorname{sech}^2[\\kappa(x-4\\kappa^2 t)], \\qquad \\partial_t u = f(u,v) + D_u\\nabla^2 u',
      variationalMeaning: '孤立子波速 $v=4\\kappa^2$ 与振幅 $2\\kappa^2$ 严格成正比（高波跑得快、宽波跑得慢）；图灵斑图要求抑制剂扩散远快于激活剂（$D_v \\gg D_u$）以锁出有限特征波矢 $k_c$。'
    },
    dimensions: {
      keyScales: [
        { symbol: 'w_{\\text{sol}}', meaning: '孤立子特征宽度 $\\kappa^{-1}$', typicalOrder: '振幅越高，波峰越尖窄且传播越快' },
        { symbol: '\\lambda_T', meaning: '图灵自组织斑图特征波长 $2\\pi/k_c$', typicalOrder: '由反应速率与扩散系数比值内禀决定，与容器大小无关' }
      ],
      dimensionlessGroups: [
        { name: '乌尔塞尔数（非线性/色散比）', formula: '\\mathrm{Ur} = \\frac{A L^2}{h^3}', physicalMeaning: '$\\mathrm{Ur}\\sim O(1)$ 时非线性陡化与色散展宽精确平衡，生成稳态孤立子' },
        { name: '扩散系数比', formula: 'd = \\frac{D_v}{D_u}', physicalMeaning: '必须超过临界阈值 $d > d_c > 1$（短程激活 + 长程抑制），才能触发图灵失稳长出周期斑图' }
      ]
    },
    limits: [
      { limitExpr: 'u\\,u_x \\to 0 \\; (\\text{关闭非线性项})', recovers: '纯色散线性艾里方程 $u_t + u_{xxx} = 0$', explanation: '任意局域波包迅速拉长弥散为振荡尾波，孤立子彻底解体。' },
      { limitExpr: 'D_v / D_u \\to 1', recovers: '扩散回归单纯抹平作用，图灵斑图彻底消失', explanation: '失去长程抑制机制，空间均匀定态对一切波矢微扰线性稳定。' }
    ],
    failureBoundary: {
      criterion: '高维强非线性波破（激波）或不可积扰动破坏无穷守恒律',
      breaksWhen: '一维 KdV 孤立子的完美弹性碰撞依赖精细可积性；真实二维浅水波、强阻尼或大振幅破浪会破坏守恒律并诱发能量辐射与波峰破碎。',
      nextTheory: '哈密顿可积与混沌理论（mec-chaos）及非平衡统计（thm-noneq）'
    },
    selfCheckPrompt: '自检：在 KdV 双孤立子追及碰撞中，大振幅快孤子追上并穿过小振幅慢孤子后，为什么大孤子不仅没有碎裂，反而被向前“推”了一小段额外相移，小孤子则向后滞后了一小段？'
  }
};

export function getPhysicsFirstPrinciples(topicId) {
  return PHYSICS_FIRST_PRINCIPLES[topicId] || null;
}
