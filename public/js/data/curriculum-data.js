// 格物天枢 · QuantaForge — 核心物理学课程与知识图谱数据
// 严格遵循 V2.0 全局 ID 字典与导出 Schema（8 大支柱 × 5 专题 = 40 专题，40/40 绑定交互仿真）

export const PILLARS = [
  {
    id: 'mechanics',
    name: '经典力学与分析力学',
    shortName: '力学变分',
    color: '#0E7490',
    summary: '从牛顿惯性动力学、简正振动与刚体欧拉进动出发，经由最小作用量变分原理与诺特定理，抵达哈密顿相空间与非线性混沌。',
    tagline: '以作用量定天枢：从力与刚体转动跃迁至对称性、相流与混沌边界'
  },
  {
    id: 'electromagnetism',
    name: '电磁场、光学与光子学',
    shortName: '电磁光学',
    color: '#1D4ED8',
    summary: '揭示电荷电流如何编织场线与电磁波，从相干干涉衍射、受激辐射激光谐振腔一路延伸至四维势与规范不变性的几何本质。',
    tagline: '光与场的协奏：麦克斯韦大统一、激光光子学与规范几何'
  },
  {
    id: 'thermodynamics',
    name: '热力学与量子统计物理',
    shortName: '热统熵增',
    color: '#B45309',
    summary: '在微观粒子统计与宏观不可逆熵增之间架起桥梁，贯通黑体辐射、费米海与玻色-爱因斯坦凝聚、临界相变及非平衡涨落耗散。',
    tagline: '从热机效率到量子系综：用熵与配分函数统领宏观涌现'
  },
  {
    id: 'relativity',
    name: '相对论与弯曲时空',
    shortName: '时空引力',
    color: '#7C3AED',
    summary: '以光速不变重塑时间与空间，借张量与黎曼曲率将引力几何化，直抵克尔旋转黑洞、霍金辐射热力学与双体并合引力波。',
    tagline: '物质告诉时空如何弯曲，时空告诉物质如何运动'
  },
  {
    id: 'quantum',
    name: '量子力学与原子物理',
    shortName: '量子原子',
    color: '#0F766E',
    summary: '抛弃经典轨道，用希尔伯特空间态矢量、氢原子中心力场轨道光谱、自旋旋量与非局域纠缠重构微观自然律。',
    tagline: '概率幅干涉、原子量子态与贝尔破缺：微观世界的公理重建'
  },
  {
    id: 'condensed',
    name: '凝聚态与量子材料',
    shortName: '凝聚态物',
    color: '#047857',
    summary: '探索阿伏伽德罗量级电子与晶格集体行为如何涌现能带半导体、声子、超导库珀对、拓扑边界态与莫特强关联自旋电子学。',
    tagline: '多者异也：晶体对称性与多体强关联催生的量子物态革命'
  },
  {
    id: 'particle',
    name: '粒子、核物理与场论',
    shortName: '粒子场论',
    color: '#BE123C',
    summary: '深入原子核结合能与聚变点火，通过二次量子化、路径积分、电弱规范破缺与 QCD 夸克禁闭重整化群揭示基本相互作用蓝图。',
    tagline: '将粒子还原为量子场的激发，以规范对称性与重整化群书写基本力'
  },
  {
    id: 'astrophysics',
    name: '天体、宇宙、流体与非线性',
    shortName: '宇宙流体',
    color: '#0369A1',
    summary: '把连续介质流体、简并量子压力、广义相对论宇宙学、磁流体等离子体与 KdV 孤立子图灵自组织汇聚为多尺度宏阔图景。',
    tagline: '上穷宇宙膨胀，下究湍流孤波：多尺度连续介质与非线性自组织'
  }
];

export const LEVELS = [
  {
    id: 1,
    name: '经典筑基',
    badge: 'L1 · 经典筑基',
    desc: '守恒直觉与基础定律'
  },
  {
    id: 2,
    name: '大学核心',
    badge: 'L2 · 大学核心',
    desc: '场方程与统计量子骨架'
  },
  {
    id: 3,
    name: '现代理论',
    badge: 'L3 · 现代理论',
    desc: '对称破缺与弯曲时空'
  },
  {
    id: 4,
    name: '前沿探索',
    badge: 'L4 · 前沿探索',
    desc: '规范场论与量子拓扑'
  }
];

export const TOPICS = [
  // ==================== 1. MECHANICS (4) ====================
  {
    id: 'mec-newton',
    pillarId: 'mechanics',
    level: 1,
    code: 'MEC-01',
    title: '牛顿定律、惯性系与动量角动量守恒',
    subtitle: 'Newtonian Dynamics, Inertial Frames & Conservation Laws',
    tagline: '以惯性参考系与二阶演化方程锁定宏观运动，用守恒量穿透复杂内力迷雾',
    formulaLatex: '\\vec{F}_{\\text{ext}} = \\frac{d\\vec{p}}{dt}, \\qquad \\vec{\\tau}_{\\text{ext}} = \\frac{d\\vec{L}}{dt}',
    keyEquations: [
      { label: '牛顿第二定律（变质量广义形式）', latex: '\\vec{F} = \\frac{d(m\\vec{v})}{dt} = m\\vec{a} + \\vec{v}\\frac{dm}{dt}' },
      { label: '动能定理与保守力势能', latex: 'W_{1\\to 2} = \\int_{1}^{2} \\vec{F}\\cdot d\\vec{r} = \\Delta K = -\\Delta U \\quad (\\vec{F} = -\\nabla U)' },
      { label: '有心力角动量守恒（开普勒面积律）', latex: '\\vec{L} = \\vec{r} \\times \\vec{p} = \\text{const} \\implies \\frac{dA}{dt} = \\frac{L}{2m}' }
    ],
    intuition: '牛顿力学最惊人的洞察在于：自然界并不决定物体的「位置」或「速度」，而是通过相互作用直接决定「加速度」（动量变化率）。只要给定初始位置与初速度，未来整条轨道便被二阶微分方程完全锁死。更进一步，当你把视线从单个受力点拉高到孤立系统整体，成对出现的内力会在求和时彼此精准抵消，于是总动量、总角动量与机械能就像账本上的不变量，即便内部发生剧烈碰撞或火箭喷气，也丝毫无法改变系统总账。',
    theoremSkeleton: [
      {
        name: '伽利略相对性原理与惯性系等价性',
        statement: '一切相对惯性系作匀速直线运动的参考系都是等价的惯性系，牛顿力学方程在伽利略变换 $\\vec{r}\\,' + " = \\vec{r} - \\vec{v}_0 t$" + ' 下保持形式不变。',
        proofIdea: '对位移变换求两次时间导数，匀速相对速度 $\\vec{v}_0$ 消去，得 $\\vec{a}\\,' + " = \\vec{a}$" + '；只要相互作用力仅依赖粒子间相对位矢与相对速度，动力学方程严格协变。'
      },
      {
        name: '质点系动量与角动量守恒定理',
        statement: '若系统合外力 $\\sum \\vec{F}_{\\text{ext}} = 0$，则总动量 $\\vec{P}$ 守恒；若系统合外力矩 $\\sum \\vec{\\tau}_{\\text{ext}} = 0$，且内力沿质点连线（强牛顿第三定律），则总角动量 $\\vec{L}$ 守恒。',
        proofIdea: '将所有质点的 $\\dot{\\vec{p}}_i = \\vec{F}_i^{\\text{ext}} + \\sum_j \\vec{F}_{ij}$ 求和，利用 $\\vec{F}_{ij} = -\\vec{F}_{ji}$ 及 $(\\vec{r}_i - \\vec{r}_j)\\times \\vec{F}_{ij} = 0$ 逐对抵消内力与内力矩。'
      },
      {
        name: '保守场无旋判据与机械能守恒',
        statement: '单连通空间中力场 $\\vec{F}(\\vec{r})$ 为保守场的充要条件是 $\\nabla \\times \\vec{F} = \\vec{0}$，此时存在标势 $U$ 使 $E = K + U$ 沿轨迹守恒。',
        proofIdea: '由斯托克斯定理，无旋场沿任意闭合回路做功为零，故功仅取决于首尾端点，定义 $U(\\vec{r}) = -\\int_{\\vec{r}_0}^{\\vec{r}} \\vec{F}\\cdot d\\vec{l}$ 即得 $d(K+U)/dt = 0$。'
      }
    ],
    prerequisites: [],
    nextTopics: ['mec-osc', 'mec-lagrange', 'mec-rigid', 'em-fields', 'thm-laws', 'thm-boltzmann', 'rel-special', 'ast-fluid'],
    historyIds: ['his-galileo', 'his-newton'],
    milestoneIds: ['his-galileo', 'his-newton'],
    caseIds: ['case-lagrange-orbit', 'case-wing-fluid'],
    labId: 'newton_collision',
    mapPos: { x: 96, y: 66 },
    researchPrompt: '请从非惯性系中的科里奥利力与离心力切入，推导地球自转如何主导大气气旋偏转与傅科摆进动，并讨论牛顿「绝对空间」概念为何最终被马赫原理与广义相对论所颠覆。'
  },
  {
    id: 'mec-osc',
    pillarId: 'mechanics',
    level: 1,
    code: 'MEC-02',
    title: '简谐振动、阻尼共振与耦合简正模',
    subtitle: 'Harmonic Oscillators, Damped Resonance & Coupled Normal Modes',
    tagline: '任何稳定平衡态的微小扰动都是谐振子；耦合系统经本征对角化分解为独立简正模',
    formulaLatex: '\\ddot{x} + 2\\gamma \\dot{x} + \\omega_0^2 x = \\frac{F_0}{m}\\cos(\\omega t)',
    keyEquations: [
      { label: '品质因数与受迫共振振幅', latex: 'A(\\omega) = \\frac{F_0/m}{\\sqrt{(\\omega_0^2 - \\omega^2)^2 + (2\\gamma\\omega)^2}}, \\qquad Q = \\frac{\\omega_0}{2\\gamma}' },
      { label: '多自由度耦合振动矩阵方程', latex: '\\mathbf{M}\\ddot{\\vec{q}} + \\mathbf{K}\\vec{q} = \\vec{0} \\implies \\det(\\mathbf{K} - \\omega^2 \\mathbf{M}) = 0' },
      { label: '弱耦合双振子拍频能量交换', latex: 'x_1(t) = A\\cos\\!\\left(\\frac{\\omega_+ - \\omega_-}{2}t\\right)\\cos\\!\\left(\\frac{\\omega_+ + \\omega_-}{2}t\\right)' }
    ],
    intuition: '把任意光滑势能曲线 $U(x)$ 在极小值附近泰勒展开，一次项因平衡为零，二次项 $U \\approx \\frac{1}{2}kx^2$ 立刻唱主角——这就是为什么小到分子化学键、中到电路 LC 振荡、大到星震与量子场，全都共享简谐振子这套通用语法。当多个振子彼此用弹簧耦合，能量看似混乱地来回倒腾，但只要旋转坐标系对齐系统的本征向量（简正坐标），整张耦合网就会瞬间解耦成几根各自按单一纯频优雅起舞的独立琴弦。',
    theoremSkeleton: [
      {
        name: '微振动线性化与简正坐标正交解耦定理',
        statement: '实对称正定质量阵 $\\mathbf{M}$ 与刚度阵 $\\mathbf{K}$ 必可同时合同对角化，使任意 $N$ 自由度耦合微振动分解为 $N$ 个独立简谐模的线性叠加。',
        proofIdea: '作变换 $\\vec{y} = \\mathbf{M}^{1/2}\\vec{q}$，将方程化为实对称矩阵 $\\mathbf{M}^{-1/2}\\mathbf{K}\\mathbf{M}^{-1/2}$ 的标准特征值问题，由谱定理存在正交矩阵将其完全对角化。'
      },
      {
        name: '阻尼共振相位滞后与能量吸收洛伦兹峰',
        statement: '受迫振子在驱动频率 $\\omega = \\omega_0$ 处驱动力与速度严格同相，相位滞后位移 $\\pi/2$，平均吸收功率达到峰值且半高全宽 $\\Delta\\omega = 2\\gamma$。',
        proofIdea: '采用复指数试探解 $z(t)=\\tilde{A}e^{i\\omega t}$，计算复导纳 $Y(\\omega)=\\dot{z}/F$ 的实部，得到功率谱呈标准洛伦兹线型，积分面积与阻尼无关。'
      }
    ],
    prerequisites: ['mec-newton'],
    nextTopics: ['mec-lagrange', 'mec-rigid', 'mec-chaos', 'em-maxwell', 'em-optics', 'qm-wave', 'cnd-phonon'],
    historyIds: ['his-galileo', 'his-lagrange'],
    milestoneIds: ['his-galileo', 'his-lagrange'],
    caseIds: ['case-ligo-interferometer'],
    labId: 'coupled_osc',
    mapPos: { x: 306, y: 66 },
    researchPrompt: '请结合耦合振子的简正模分解，说明如何将 $N\\to\\infty$ 的一维弹簧质点链取连续极限得到波动方程，并解释这种从离散模式到连续场模的过渡如何直接启发量子场论的正则量子化。'
  },
  {
    id: 'mec-lagrange',
    pillarId: 'mechanics',
    level: 2,
    code: 'MEC-03',
    title: '最小作用量原理、拉格朗日方程与诺特定理',
    subtitle: 'Principle of Least Action, Euler-Lagrange Equations & Noether Theorem',
    tagline: '抛弃繁琐约束矢量，让自然沿作用量驻值路径前行，用对称性一键解码守恒律',
    formulaLatex: '\\delta S = \\delta \\int_{t_1}^{t_2} L(q, \\dot{q}, t)\\,dt = 0 \\iff \\frac{d}{dt}\\frac{\\partial L}{\\partial \\dot{q}_i} - \\frac{\\partial L}{\\partial q_i} = 0',
    keyEquations: [
      { label: '广义动量与循环坐标守恒', latex: 'p_i = \\frac{\\partial L}{\\partial \\dot{q}_i}, \\qquad \\frac{\\partial L}{\\partial q_i} = 0 \\implies \\dot{p}_i = 0' },
      { label: '诺特定理守恒荷公式', latex: 'Q = \\sum_i \\frac{\\partial L}{\\partial \\dot{q}_i}\\,\\delta q_i - H\\,\\delta t = \\text{const}' },
      { label: '最速降线（摆线）泛函变分', latex: 'T[y] = \\int_{x_1}^{x_2} \\sqrt{\\frac{1 + y\'^2}{2gy}}\\,dx \\implies y(1+y\'^2) = 2R' }
    ],
    intuition: '牛顿像个拿着放大镜紧盯当下瞬间的会计，每一毫秒都要把所有约束反力、张力、支持力拆解成矢量再求和；而拉格朗日与哈密顿则飞到高空鸟瞰整段时空旅程：只要写出动能减势能 $L=T-V$ 这个纯标量，真实物理轨道永远是让全程作用量积分取驻值的那一条，所有理想约束力自动蒸发。更震撼的是艾米·诺特的启示：作用量只要对时间平移、空间平移或旋转保持不变，就必然分别逼出能量、动量与角动量守恒——守恒律不是巧合，而是宇宙对称性的影子。',
    theoremSkeleton: [
      {
        name: '哈密顿最小作用量原理与欧拉-拉格朗日方程',
        statement: '在固定始末位形 $q(t_1), q(t_2)$ 的所有光滑虚路径中，真实力学轨迹使作用量泛函 $S[q]=\\int L(q,\\dot{q},t)\\,dt$ 的一阶变分 $\\delta S = 0$。',
        proofIdea: '对 $\\delta S = \\int (\\frac{\\partial L}{\\partial q}\\delta q + \\frac{\\partial L}{\\partial \\dot{q}}\\delta\\dot{q})\\,dt$ 的第二项施行分部积分，利用端点 $\\delta q(t_1)=\\delta q(t_2)=0$ 与变分基本引理导出欧拉-拉格朗日方程。'
      },
      {
        name: '诺特第一定理（对称性与守恒律等价）',
        statement: '若作用量泛函 $S$ 在单参数连续微分同胚变换群下保持不变（或拉氏量仅相差一个全时间导数 $dF/dt$），则必存在一个沿运动方程严格守恒的诺特荷 $Q$。',
        proofIdea: '将 $\\delta L = \\frac{dF}{dt}$ 按链式法则展开并代入欧拉-拉格朗日方程，合并为全导数 $\\frac{d}{dt}(\\sum \\frac{\\partial L}{\\partial \\dot{q}_i}\\delta q_i - F) = 0$。'
      },
      {
        name: '贝尔特拉米恒等式与最速降线求解',
        statement: '若被积泛函 $f(y, y\' )$ 不显含自变量 $x$，则欧拉方程存在首次积分 $f - y\' \\frac{\\partial f}{\\partial y\'} = C$。',
        proofIdea: '计算 $\\frac{d}{dx}(f - y\' f_{y\'}) = y\'(f_y - \\frac{d}{dx}f_{y\'}) = 0$；代入重力最速降线泛函即可积分得出标准摆线参数方程。'
      }
    ],
    prerequisites: ['mec-newton', 'mec-osc'],
    nextTopics: ['mec-chaos', 'rel-tensor', 'rel-gr', 'qm-wave', 'prt-qft'],
    historyIds: ['his-lagrange', 'his-noether'],
    milestoneIds: ['his-lagrange', 'his-noether'],
    caseIds: ['case-lagrange-orbit'],
    labId: 'brachistochrone',
    mapPos: { x: 526, y: 66 },
    researchPrompt: '请说明最小作用量原理为何在经典力学、麦克斯韦电动力学、广义相对论（爱因斯坦-希尔伯特作用量）和量子路径积分中成为统领一切物理学的核心框架，并演示如何用拉氏量对称性推导出电磁场能量动量守恒。'
  },
  {
    id: 'mec-chaos',
    pillarId: 'mechanics',
    level: 3,
    code: 'MEC-04',
    title: '哈密顿相空间、三体轨道与非线性混沌',
    subtitle: 'Hamiltonian Phase Space, Three-Body Orbits & Deterministic Chaos',
    tagline: '在保体积的辛几何相流中，确定性方程也能因指数级初值敏感而涌现不可预测的混沌',
    formulaLatex: '\\dot{q}_i = \\frac{\\partial H}{\\partial p_i}, \\quad \\dot{p}_i = -\\frac{\\partial H}{\\partial q_i}, \\qquad |\\delta \\vec{Z}(t)| \\sim |\\delta \\vec{Z}(0)| e^{\\lambda t}',
    keyEquations: [
      { label: '勒让德变换与哈密顿量', latex: 'H(q, p, t) = \\sum_i p_i \\dot{q}_i - L(q, \\dot{q}, t)' },
      { label: '泊松括号与物理量时间演化', latex: '\\frac{dA}{dt} = \\{A, H\\} + \\frac{\\partial A}{\\partial t}, \\qquad \\{f, g\\} = \\sum_i \\left(\\frac{\\partial f}{\\partial q_i}\\frac{\\partial g}{\\partial p_i} - \\frac{\\partial f}{\\partial p_i}\\frac{\\partial g}{\\partial q_i}\\right)' },
      { label: '刘维尔相空间体积守恒定理', latex: '\\frac{d\\rho}{dt} = \\frac{\\partial \\rho}{\\partial t} + \\{\\rho, H\\} = 0, \\qquad \\nabla_{\\vec{Z}} \\cdot \\dot{\\vec{Z}} = 0' }
    ],
    intuition: '拉格朗日方程把位置和速度绑在一起，而哈密顿力学通过勒让德变换将舞台升级为由广义坐标 $q$ 与广义动量 $p$ 平权张成的 $2N$ 维相空间。系统演化就像一团不可压缩的流体在相空间中流动（刘维尔定理）。在可积系统里，相轨被优雅地束缚在甜甜圈般的 KAM 不变环面上；可一旦引入三体引力或非线性耦合，环面破裂，这团相流体虽体积不变，却被像揉面团一样不断拉伸折叠——相差百万分之一的初始误差在李雅普诺夫时间内便被指数放大到吞噬整个轨道。',
    theoremSkeleton: [
      {
        name: '刘维尔定理与哈密顿相流的辛结构保持',
        statement: '保守哈密顿系统的时间演化映射保持相空间体积元 $dq_1\\cdots dq_N dp_1\\cdots dp_N$ 与辛二形式 $\\omega = \\sum dp_i \\wedge dq_i$ 严格不变。',
        proofIdea: '直接计算相流矢量场散度 $\\sum_i (\\frac{\\partial \\dot{q}_i}{\\partial q_i} + \\frac{\\partial \\dot{p}_i}{\\partial p_i}) = \\sum_i (\\frac{\\partial^2 H}{\\partial q_i \\partial p_i} - \\frac{\\partial^2 H}{\\partial p_i \\partial q_i}) = 0$。'
      },
      {
        name: '庞加莱不可积性与 KAM 环面破裂定理',
        statement: '限制性三体问题不存在除雅可比积分之外的解析首次积分；在弱微扰下，频率比满足丢番图无理数条件的大多数不变环面得以幸存，而共振环面破碎形成同宿缠结与混沌海。',
        proofIdea: '利用庞加莱截面将连续相流降维为保面积映射，考察共振岛周围双曲不动点的稳定流形与不稳定流形横截相交，导出斯梅尔马蹄拓扑混沌。'
      },
      {
        name: '辛积分算法的长期能量保真原理',
        statement: '针对长期天体轨道仿真，传统龙格-库塔法会产生世俗能量漂移，而蛙跳法（Velocity Verlet）等辛算法严格守恒一个与原 $H$ 仅差 $O(\\Delta t^2)$ 的影子哈密顿量。',
        proofIdea: '将单步演化分解为动能漂移与势能踢动两个精确正则变换的复合，利用 Baker-Campbell-Hausdorff 公式证明数值能量误差永久有界振荡。'
      }
    ],
    prerequisites: ['mec-lagrange', 'mec-osc'],
    nextTopics: ['thm-noneq', 'ast-nonlinear'],
    historyIds: ['his-newton', 'his-lagrange'],
    milestoneIds: ['his-newton', 'his-lagrange'],
    caseIds: ['case-lagrange-orbit'],
    labId: 'orbital_threebody',
    mapPos: { x: 996, y: 66 },
    researchPrompt: '请结合拉格朗日点 $L_1$–$L_5$ 的有效势地形，解释韦布望远镜为何选择绕日地 $L_2$ 点做晕轨道（Halo Orbit）巡航，并说明为何深空长期仿真必须采用辛积分算法而非标准 RK4。'
  },
  {
    id: 'mec-rigid',
    pillarId: 'mechanics',
    level: 2,
    code: 'MEC-05',
    title: '刚体转动、惯量张量与欧拉陀螺进动',
    subtitle: 'Rigid Body Dynamics, Inertia Tensor & Euler Gyroscopic Precession',
    tagline: '角动量与角速度在三维空间未必共线：惯量主轴与欧拉方程揭示陀螺进动与中间轴翻转之谜',
    formulaLatex: 'I_1\\dot{\\omega}_1 - (I_2 - I_3)\\omega_2\\omega_3 = \\tau_1, \\qquad \\vec{L} = \\mathbf{I}\\,\\vec{\\omega}',
    keyEquations: [
      { label: '惯量张量与主轴对角化', latex: 'I_{ij} = \\int \\rho(\\vec{r})\\left(r^2\\delta_{ij} - x_i x_j\\right)dV, \\qquad T_{\\text{rot}} = \\frac{1}{2}\\sum_{k=1}^{3} I_k \\omega_k^2' },
      { label: '无力矩刚体欧拉动力学方程组', latex: 'I_1\\dot{\\omega}_1 = (I_2 - I_3)\\omega_2\\omega_3, \\quad I_2\\dot{\\omega}_2 = (I_3 - I_1)\\omega_3\\omega_1, \\quad I_3\\dot{\\omega}_3 = (I_1 - I_2)\\omega_1\\omega_2' },
      { label: '重陀螺稳态进动角速度（快速自旋近似）', latex: '\\Omega_p = \\frac{M g l}{I_3 \\omega_s}, \\qquad \\vec{\\tau} = \\vec{\\Omega}_p \\times \\vec{L}' }
    ],
    intuition: '日常直觉总以为物体往哪转、角动量就指哪，可一旦进入三维刚体世界，质量分布各向异性让惯量升级为二阶对称张量 $\\mathbf{I}$，角动量 $\\vec{L}=\\mathbf{I}\\vec{\\omega}$ 往往斜着偏离瞬时转轴！唯有沿着三条彼此正交的「惯量主轴」旋转，角动量才与角速度重合。更震撼的是宇航员在空间站失重环境中拍下的贾尼别科夫效应：把一只 T 形蝶形螺母绕最小或最大惯量主轴旋转，姿态稳如磐石；可一旦绕中间惯量主轴旋转，哪怕一丝微扰也会触发指数失稳，使螺母在半空中周期性地突然 $180^\\circ$ 翻转——那是角动量球与转动动能椭球交线（波洛霍德曲线）在鞍点处必然上演的几何奇迹。',
    theoremSkeleton: [
      {
        name: '惯量张量实对称性与主轴正交对角化定理',
        statement: '任意三维刚体绕质心（或定点）的惯量张量 $\\mathbf{I}$ 为实对称正定矩阵，必存在一组右手正交主轴系使非对角惯量积全部为零，角动量简化为 $L_k = I_k\\omega_k$。',
        proofIdea: '由矩阵定义 $I_{ij}=I_{ji}$ 及转动动能 $T = \\frac{1}{2}\\vec{\\omega}^T\\mathbf{I}\\vec{\\omega} > 0$，应用实对称矩阵谱定理即得三正实主转动惯量 $I_1, I_2, I_3$ 及正交特征基。'
      },
      {
        name: '贾尼别科夫中间轴失稳定理（网球拍定理）',
        statement: '对三主转动惯量满足 $I_1 < I_2 < I_3$ 的自由刚体，绕最小主轴 $I_1$ 与最大主轴 $I_3$ 的定轴转动线性稳定，而绕中间主轴 $I_2$ 的定轴转动绝对不稳定。',
        proofIdea: '在 $\\vec{\\omega} = (\\delta\\omega_1, \\omega_0, \\delta\\omega_3)$ 附近线性化无力矩欧拉方程，消去 $\\delta\\omega_3$ 得 $\\delta\\ddot{\\omega}_1 = +\\frac{(I_2-I_1)(I_3-I_2)}{I_1 I_3}\\omega_0^2 \\delta\\omega_1$，正系数导出指数发散实特征根；几何上能量椭球与角动量球交线在中间轴交点构成双曲鞍点。'
      },
      {
        name: '陀螺定轴性与外力矩正交进动机制',
        statement: '高速旋转对称陀螺受重力矩 $\\vec{\\tau} = \\vec{r}\\times M\\vec{g}$ 作用时不会倒下，而是使角动量矢量沿与力矩同向（水平切向）匀速进动，进动角速率 $\\Omega_p \\approx Mgl/(I_3\\omega_s)$。',
        proofIdea: '由 $d\\vec{L} = \\vec{\\tau}\\,dt$，力矩垂直于自旋角动量 $\\vec{L}$ 且位于水平面内，故在 $L \\gg L_{\\text{prec}}$ 时只改变 $\\vec{L}$ 的方位角而不倾倒，同时叠加上微小高频章动。'
      }
    ],
    prerequisites: ['mec-newton', 'mec-osc'],
    nextTopics: [],
    historyIds: ['his-newton', 'his-lagrange'],
    milestoneIds: ['his-newton', 'his-lagrange'],
    caseIds: ['case-lagrange-orbit'],
    labId: 'rigid_gyro',
    mapPos: { x: 756, y: 66 },
    researchPrompt: '请结合惯量椭球与角动量守恒球面的交线（波洛霍德曲线），解释早期美国探索者一号（Explorer 1）自旋稳定卫星为何因柔性天线耗散转动动能 $T$ 而无法保持绕最小主轴旋转、最终翻转成绕最大主轴翻滚的真实航天物理教训。'
  },

  // ==================== 2. ELECTROMAGNETISM (4) ====================
  {
    id: 'em-fields',
    pillarId: 'electromagnetism',
    level: 1,
    code: 'EM-01',
    title: '库仑高斯定律、静电场与电势多极展开',
    subtitle: 'Coulomb-Gauss Law, Electrostatics & Multipole Expansion',
    tagline: '用通量与散度把超距作用转化为局域场方程，以多极矩层级刻画远场电势结构',
    formulaLatex: '\\nabla \\cdot \\vec{E} = \\frac{\\rho}{\\varepsilon_0}, \\qquad \\vec{E} = -\\nabla \\varphi, \\qquad \\nabla^2 \\varphi = -\\frac{\\rho}{\\varepsilon_0}',
    keyEquations: [
      { label: '高斯通量定律（积分形式）', latex: '\\oint_{\\partial V} \\vec{E}\\cdot d\\vec{S} = \\frac{Q_{\\text{enc}}}{\\varepsilon_0}' },
      { label: '静电场能量密度', latex: 'u_e = \\frac{1}{2}\\varepsilon_0 |\\vec{E}|^2, \\qquad U = \\frac{1}{2}\\int \\rho(\\vec{r})\\varphi(\\vec{r})\\,d^3r' },
      { label: '远场电势多极展开（单极+偶极+四极）', latex: '\\varphi(\\vec{r}) = \\frac{1}{4\\pi\\varepsilon_0}\\left(\\frac{Q}{r} + \\frac{\\vec{p}\\cdot\\hat{r}}{r^2} + \\frac{1}{2}\\sum_{i,j}\\frac{Q_{ij}\\hat{r}_i\\hat{r}_j}{r^3} + \\cdots\\right)' }
    ],
    intuition: '如果你还把库仑力看作两个电荷隔空推拉的「幽灵超距力」，就很难理解电荷周围的空间其实本身就是有能量、有张力的物理实在。高斯定律给出了极富画面感的拓扑解释：把电场线想象成从正电荷喷涌而出的不可压缩水流，不管你用什么歪七扭八的封闭口袋把电荷包起来，穿出口袋的总通量只由口袋里藏着多少净电荷决定，与电荷怎么摆、口袋长什么样统统无关。而在远处观察一团复杂电荷分布时，细节会按 $1/r$ 阶次依次模糊，只剩下总电荷、电偶极矩与电四极矩逐级发声。',
    theoremSkeleton: [
      {
        name: '高斯定律与平方反比律的几何等价性',
        statement: '三维空间中静电场通量仅取决于闭合面内包围电荷量，这是库仑力严格服从 $1/r^2$ 衰减与三维球面面积 $4\\pi r^2$ 恰好抵消的几何结果。',
        proofIdea: '利用立体角微元 $d\\Omega = (\\hat{r}\\cdot d\\vec{S})/r^2$，闭合曲面对内部点电荷张开的总立体角恒为 $4\\pi$，对外部点电荷净立体角为 $0$，结合叠加原理与散度定理得微分形式。'
      },
      {
        name: '泊松方程唯一性定理与镜像法合法性',
        statement: '给定区域内电荷分布 $\\rho$ 及边界电势（狄利克雷条件）或法向场强（诺伊曼条件），静电势 $\\varphi$ 的解唯一存在（诺伊曼条件差一常数）。',
        proofIdea: '假设存在两解 $\\varphi_1, \\varphi_2$，令 $\\psi = \\varphi_1 - \\varphi_2$ 满足拉普拉斯方程 $\\nabla^2\\psi = 0$，由格林第一恒等式 $\\int |\\nabla\\psi|^2 dV = \\oint \\psi\\nabla\\psi\\cdot d\\vec{S} = 0$，推得 $\\nabla\\psi \\equiv 0$。'
      },
      {
        name: '恩绍定理（Earnshaw Theorem）',
        statement: '仅靠静电场无法在无电荷自由空间中将带电粒子稳定悬浮于某一点。',
        proofIdea: '在无源区域 $\\nabla^2\\varphi = 0$，由调和函数极值原理，电势不可能存在局部严格极小或极大值，任何平衡点必为至少沿一个方向失稳的鞍点——这直接催生了动态保罗射频离子阱。'
      }
    ],
    prerequisites: ['mec-newton'],
    nextTopics: ['em-maxwell', 'qm-spin'],
    historyIds: ['his-faraday'],
    milestoneIds: ['his-faraday'],
    caseIds: ['case-electrostatic-trap'],
    labId: 'em_dipole',
    mapPos: { x: 155, y: 140 },
    researchPrompt: '请从恩绍定理出发，解释为何静态四极电场无法在三维空间稳定囚禁单个带电离子，而保罗离子阱如何通过交变射频四极场制造“旋转马鞍面”的时间平均有效势井，并应用于原子钟与离子阱量子计算机。'
  },
  {
    id: 'em-maxwell',
    pillarId: 'electromagnetism',
    level: 2,
    code: 'EM-02',
    title: '麦克斯韦方程组、位移电流与电磁波辐射',
    subtitle: 'Maxwell Equations, Displacement Current & Electromagnetic Radiation',
    tagline: '补上一项位移电流，电与磁便交织成以光速自持奔跑的横电磁波',
    formulaLatex: '\\nabla \\times \\vec{E} = -\\frac{\\partial \\vec{B}}{\\partial t}, \\qquad \\nabla \\times \\vec{B} = \\mu_0 \\vec{J} + \\mu_0\\varepsilon_0\\frac{\\partial \\vec{E}}{\\partial t}',
    keyEquations: [
      { label: '真空电磁波波动方程与光速预言', latex: '\\nabla^2 \\vec{E} - \\mu_0\\varepsilon_0\\frac{\\partial^2 \\vec{E}}{\\partial t^2} = \\vec{0}, \\qquad c = \\frac{1}{\\sqrt{\\mu_0\\varepsilon_0}}' },
      { label: '坡印廷能流矢量与能量守恒', latex: '\\vec{S} = \\frac{1}{\\mu_0}(\\vec{E} \\times \\vec{B}), \\qquad \\frac{\\partial u}{\\partial t} + \\nabla\\cdot\\vec{S} = -\\vec{J}\\cdot\\vec{E}' },
      { label: '加速电荷拉莫尔辐射功率公式', latex: 'P = \\frac{q^2 a^2}{6\\pi\\varepsilon_0 c^3}' }
    ],
    intuition: '在麦克斯韦之前，电、磁与光学是物理学里各自为政的三座孤岛。麦克斯韦检查安培环路定律在充电电容器极板间出现的电荷守恒矛盾，天才地添上「位移电流」$\\varepsilon_0 \\partial\\vec{E}/\\partial t$：即便真空里一个自由电子都没有，变化着的电场照样能像真实电流一样拧出涡旋磁场；而法拉第定律又说变化磁场会反向拧出涡旋电场。于是电场与磁场无需任何介质支撑，像左右脚交替蹬地一样以 $c=1/\\sqrt{\\mu_0\\varepsilon_0}$ 向宇宙深处飞奔——光原来就是电磁波。',
    theoremSkeleton: [
      {
        name: '位移电流与电荷连续性方程的自洽推导',
        statement: '仅有传导电流的安培定律 $\\nabla\\times\\vec{B}=\\mu_0\\vec{J}$ 取散度给出 $\\nabla\\cdot\\vec{J}=0$，与非稳态电荷守恒 $\\nabla\\cdot\\vec{J}+\\partial\\rho/\\partial t=0$ 矛盾；加入 $\\mu_0\\varepsilon_0\\partial\\vec{E}/\\partial t$ 方得全局自洽。',
        proofIdea: '对修正后的安培-麦克斯韦定律两边取散度，利用 $\\nabla\\cdot(\\nabla\\times\\vec{B})\\equiv 0$ 及高斯定律 $\\nabla\\cdot\\vec{E}=\\rho/\\varepsilon_0$，严格恢复连续性方程。'
      },
      {
        name: '电磁波横波性与波阻抗推导',
        statement: '真空平面电磁波满足 $\\vec{k}\\perp\\vec{E}\\perp\\vec{B}$，且电场与磁场振幅比恒等于真空波阻抗 $Z_0 = |\\vec{E}|/|\\vec{H}| = \\sqrt{\\mu_0/\\varepsilon_0} \\approx 377\\,\\Omega$。',
        proofIdea: '将单色平面波 $\\vec{E}_0 e^{i(\\vec{k}\\cdot\\vec{r}-\\omega t)}$ 代入无源麦克斯韦四方程，微分算子化为代数关系 $\\vec{k}\\cdot\\vec{E}=0$、$\\vec{k}\\times\\vec{E}=\\omega\\vec{B}$，立得正交性与色散 $\\omega=ck$。'
      },
      {
        name: '赫兹偶极子辐射与远场 $1/r$ 衰减律',
        statement: '交变电偶极子在远区（$r\\gg\\lambda$）激发辐射场 $E_\\theta \\propto \\sin\\theta/r$，辐射能流沿径向按 $1/r^2$ 衰减，从而把净能量不可逆地送往无穷远。',
        proofIdea: '由推迟势 $\\vec{A}(\\vec{r},t) = \\frac{\\mu_0}{4\\pi r}\\dot{\\vec{p}}(t-r/c)$ 求旋度，保留仅按 $1/r$ 衰减的加速度主导项，对球面积分坡印廷矢量得到总辐射功率正比于 $\\omega^4$。'
      }
    ],
    prerequisites: ['em-fields', 'mec-osc'],
    nextTopics: ['em-optics', 'em-gauge', 'rel-special', 'rel-tensor', 'ast-plasma'],
    historyIds: ['his-faraday', 'his-maxwell'],
    milestoneIds: ['his-faraday', 'his-maxwell'],
    caseIds: ['case-antenna-radar'],
    labId: 'em_wave',
    mapPos: { x: 380, y: 140 },
    researchPrompt: '请推导电磁波在良导体与等离子体中的色散关系与趋肤深度，并解释为何海底潜艇难以接收高频电磁波、而地球电离层却能将短波无线电反射回地面实现跨洋通信。'
  },
  {
    id: 'em-optics',
    pillarId: 'electromagnetism',
    level: 2,
    code: 'EM-03',
    title: '波动光学、菲涅耳衍射与激光干涉测距',
    subtitle: 'Wave Optics, Fresnel-Fraunhofer Diffraction & Laser Interferometry',
    tagline: '利用相位差与相干叠加，把微不可察的空间位移放大为明暗交替的干涉条纹',
    formulaLatex: 'I = I_1 + I_2 + 2\\sqrt{I_1 I_2}\\cos\\Delta\\phi, \\qquad \\Delta\\phi = \\frac{2\\pi}{\\lambda}\\Delta L',
    keyEquations: [
      { label: '夫琅禾费衍射傅里叶变换关系', latex: 'U(x,y) \\propto \\iint_{\\Sigma} A(\\xi,\\eta)\\, e^{-i\\frac{2\\pi}{\\lambda z}(x\\xi + y\\eta)}\\,d\\xi\\,d\\eta' },
      { label: '瑞利角分辨极限（圆孔艾里斑）', latex: '\\theta_{\\min} \\approx 1.22\\frac{\\lambda}{D}' },
      { label: '法布里-珀罗高精细度光学谐振腔', latex: 'T(\\delta) = \\frac{1}{1 + F\\sin^2(\\delta/2)}, \\qquad F = \\frac{4R}{(1-R)^2}' }
    ],
    intuition: '日常尺子受限于刻度粗细，但光波自带一把波长仅数百纳米的天然光栅尺。两束相干光相遇时，决定明暗的不是能量简单相加，而是复振幅矢量的首尾相接：哪怕一条光路仅仅伸长半个波长，波峰恰好撞上波谷，强光也能凭空熄灭成彻底的黑暗。而在远场衍射里，透镜后焦面上的衍射图样竟然就是物体孔径透射函数的二维空间傅里叶频谱——光学成像本质上是一场以光速运行的模拟傅里叶分析。',
    theoremSkeleton: [
      {
        name: '惠更斯-菲涅耳原理与基尔霍夫衍射积分',
        statement: '波前上每一点都可视为发射球面子波的次级相干波源，空间任一点的复振幅为所有子波带倾斜因子的相干叠加；在远场傍轴近似下退化为二维傅里叶变换。',
        proofIdea: '对亥姆霍兹方程 $(\\nabla^2 + k^2)U = 0$ 应用格林第二恒等式，选自由空间格林函数 $e^{ikr}/r$，在夫琅禾费条件 $z \\gg a^2/\\lambda$ 下忽略二次相位因子。'
      },
      {
        name: '迈克尔逊干涉仪与亚原子级相位测距极限',
        statement: '分束镜将激光分成两臂正交传播再汇合，臂长微变 $\\Delta L$ 引起相位漂移 $\\Delta\\phi = 4\\pi\\Delta L/\\lambda$；结合法布里-珀罗臂腔多次反射可将有效光程放大数百倍。',
        proofIdea: '利用光学腔精细度 $\\mathcal{F}$ 提升相位斜率 $\\partial I/\\partial L$，其量子散粒噪声极限满足 $\\Delta L_{\\min} \\sim \\lambda/(4\\pi\\sqrt{N_{\\text{photon}}})$。'
      }
    ],
    prerequisites: ['em-maxwell', 'mec-osc'],
    nextTopics: ['qm-wave', 'rel-gw', 'em-laser'],
    historyIds: ['his-maxwell', 'his-michelson', 'his-laser', 'his-bell-ligo'],
    milestoneIds: ['his-maxwell', 'his-michelson', 'his-laser', 'his-bell-ligo'],
    caseIds: ['case-ligo-interferometer', 'case-fiber-laser'],
    labId: 'interferometry',
    mapPos: { x: 605, y: 140 },
    researchPrompt: '请结合夫琅禾费衍射的傅里叶本质与瑞利判据，解释现代极紫外光刻机（EUV, 13.5 nm）如何通过缩短波长与增大数值孔径 NA 突破纳米芯片制造分辨率极限，以及计算光学超分辨成像如何绕开衍射屏障。'
  },
  {
    id: 'em-gauge',
    pillarId: 'electromagnetism',
    level: 4,
    code: 'EM-04',
    title: '四维电磁势、规范不变性与阿哈罗诺夫-玻姆效应',
    subtitle: 'Four-Potential, U(1) Gauge Invariance & Aharonov-Bohm Effect',
    tagline: '电磁势并非数学辅助工具，而是作为 U(1) 纤维丛联络直接编织量子波函数相位',
    formulaLatex: 'A_\\mu \\to A_\\mu + \\partial_\\mu \\chi, \\qquad \\psi \\to e^{i\\frac{q}{\\hbar}\\chi}\\psi, \\qquad \\Delta\\phi_{\\text{AB}} = \\frac{q}{\\hbar}\\oint \\vec{A}\\cdot d\\vec{l} = \\frac{q\\Phi_B}{\\hbar}',
    keyEquations: [
      { label: '协变导数与最小耦合规则', latex: 'D_\\mu = \\partial_\\mu + i\\frac{q}{\\hbar}A_\\mu, \\qquad [D_\\mu, D_\\nu] = i\\frac{q}{\\hbar}F_{\\mu\\nu}' },
      { label: '电磁场强张量与齐次麦克斯韦方程', latex: 'F_{\\mu\\nu} = \\partial_\\mu A_\\nu - \\partial_\\nu A_\\mu, \\qquad \\partial_{[\\lambda}F_{\\mu\\nu]} = 0' },
      { label: '麦克斯韦拉格朗日密度与洛伦兹规范', latex: '\\mathcal{L}_{\\text{EM}} = -\\frac{1}{4\\mu_0}F_{\\mu\\nu}F^{\\mu\\nu} - J^\\mu A_\\mu, \\qquad \\partial_\\mu A^\\mu = 0' }
    ],
    intuition: '在经典电磁学里，大家常把标势 $\\varphi$ 和矢势 $\\vec{A}$ 当作算完电场磁场就能扔掉的「脚手架」。然而在量子世界里，阿哈罗诺夫-玻姆实验给出了惊天反转：让电子束绕过一根内部有磁通、外部磁场 $\\vec{B}$ 严格为零的无限长螺线管，电子全程没受过一丁点洛伦兹力，干涉条纹却实实在在发生了平移！原因在于管外 $\\vec{A}$ 并不为零，它的环路积分把磁通锁进了波函数相位里。从此物理学明白：局部 $U(1)$ 相位对称性并非被动性质，恰恰是它强迫宇宙必须存在电磁规范场 $A_\\mu$。',
    theoremSkeleton: [
      {
        name: '局域 U(1) 规范不变性导出电磁相互作用（规范原理）',
        statement: '要求自由带电物质场拉氏量在时空依赖的局域相位旋转 $\\psi(x)\\to e^{i\\alpha(x)}\\psi(x)$ 下严格不变，必然唯一引入规范联络 $A_\\mu$ 及最小耦合 $p_\\mu \\to p_\\mu - qA_\\mu$。',
        proofIdea: '普通导数 $\\partial_\\mu(e^{i\\alpha}\\psi)$ 多出额外项 $i(\\partial_\\mu\\alpha)e^{i\\alpha}\\psi$，唯有引入按 $A_\\mu \\to A_\\mu - \\frac{\\hbar}{q}\\partial_\\mu\\alpha$ 变换的矢量场构成协变导数 $D_\\mu$ 才能精准抵消。'
      },
      {
        name: '阿哈罗诺夫-玻姆拓扑相位与外村彰实验验证',
        statement: '绕过屏蔽磁通管的两条电子路径产生不可消除的几何相位差 $\\Delta\\phi_{\\text{AB}} = q\\Phi_B/\\hbar$，仅依赖环绕数与总磁通，与路径具体形状无关。',
        proofIdea: '由薛定谔方程最小耦合项得到路径相位因子 $\\exp(\\frac{iq}{\\hbar}\\int \\vec{A}\\cdot d\\vec{l})$，两路径之差构成闭环积分，经斯托克斯定理等于磁通 $\\Phi_B$，1986 年外村彰用超导屏蔽微环彻底排除了漏磁干扰。'
      }
    ],
    prerequisites: ['em-maxwell', 'rel-tensor', 'qm-wave'],
    nextTopics: ['cnd-topo', 'prt-sm'],
    historyIds: ['his-maxwell', 'his-yangmills'],
    milestoneIds: ['his-maxwell', 'his-yangmills'],
    caseIds: ['case-mri-squid'],
    labId: 'aharonov_bohm',
    mapPos: { x: 1090, y: 140 },
    researchPrompt: '请从纤维丛几何的视角，对照广义相对论中的克里斯托费尔联络/黎曼曲率与电磁学中的四维势 $A_\\mu$/场强 $F_{\\mu\\nu}$，说明吴大峻-杨振宁字典如何将规范场论、贝里相位与现代拓扑物理统一起来。'
  },
  {
    id: 'em-laser',
    pillarId: 'electromagnetism',
    level: 3,
    code: 'EM-05',
    title: '受激辐射、激光谐振腔与非线性光学',
    subtitle: 'Stimulated Emission, Optical Cavities & Nonlinear Photonics',
    tagline: '粒子数反转与光学谐振腔把杂乱热光雪崩放大为高度单色、同相克隆的相干光子流',
    formulaLatex: '\\frac{A_{21}}{B_{21}} = \\frac{8\\pi h \\nu^3}{c^3}, \\qquad g_{\\text{th}} = \\alpha_i + \\frac{1}{2L}\\ln\\!\\left(\\frac{1}{R_1 R_2}\\right)',
    keyEquations: [
      { label: '爱因斯坦三系数热平衡关系', latex: 'N_2 A_{21} + N_2 B_{21}\\rho(\\nu) = N_1 B_{12}\\rho(\\nu), \\qquad B_{12} = B_{21}' },
      { label: '法布里-珀罗激光纵模间隔（自由光谱范围）', latex: '\\Delta\\nu_{\\text{FSR}} = \\frac{c}{2nL}, \\qquad \\theta_B = \\arctan\\!\\left(\\frac{n_2}{n_1}\\right)' },
      { label: '非线性极化展开与二次谐波倍频（SHG）', latex: 'P(t) = \\varepsilon_0\\!\\left(\\chi^{(1)}E + \\chi^{(2)}E^2 + \\chi^{(3)}E^3 + \\cdots\\right), \\qquad \\Delta k = k_{2\\omega} - 2k_\\omega = 0' }
    ],
    intuition: '普通灯泡像一群各自乱喊的合唱团，每个原子随机自发吐出方向与相位杂乱无章的光子；而爱因斯坦早在 1917 年便预言了“受激辐射”：一颗路过的光子可以诱使高能级电子跃迁，并克隆出一颗频率、偏振、传播方向与相位分毫不差的孪生光子！在热平衡下低能级电子总比高能级多，光子只会被吸收；唯有通过外部泵浦强行造出「粒子数反转」，再把增益介质夹在两面高反镜组成的谐振腔里，让满足驻波条件的光子来回折返雪崩倍增，一旦增益压过镜面损耗，输出功率立刻跨过阈值拐点直冲云霄——强激光的巨幅电场甚至能把介质拉进非线性区，生出倍频绿光与飞秒光频梳。',
    theoremSkeleton: [
      {
        name: '爱因斯坦 A/B 系数关系与粒子数反转放大条件',
        statement: '光通过二能级介质的净增益系数 $\\gamma(\\nu) \\propto (N_2 - \\frac{g_2}{g_1}N_1)B_{21}$；要实现光放大（$\\gamma>0$）必须打破热平衡玻尔兹曼分布，达成粒子数反转 $N_2/g_2 > N_1/g_1$。',
        proofIdea: '在热平衡下联立自发辐射、受激吸收与受激辐射速率方程，令辐射能量密度 $\\rho(\\nu)$ 严格还原普朗克黑体谱，直接锁死 $A_{21}/B_{21} = 8\\pi h\\nu^3/c^3$（由此也解释了为何高频 X 射线激光极难实现）。'
      },
      {
        name: '光学谐振腔纵模筛选、布儒斯特低损耗偏振与激射阈值',
        statement: '腔内光波往返一周增益须抵消内损耗与端镜透射损耗，即 $R_1 R_2 e^{2(g-\\alpha_i)L} \\ge 1$；仅有落在增益线型内且满足 $2nL = m\\lambda$ 的离散纵模起振，腔内插入布儒斯特角斜片可无损锁出纯线偏振激光。',
        proofIdea: '追踪平面波往返一圈的复振幅增长因子；在布儒斯特角 $\\tan\\theta_B = n_2/n_1$ 处，$p$ 偏振反射率严格为零，经多次往返后唯一幸存并占领激光输出。'
      },
      {
        name: '非中心对称晶体中的二次谐波相位匹配',
        statement: '强激光场激发二阶非线性极化 $P^{(2)} \\propto \\chi^{(2)}E^2$ 产生倍频光 $2\\omega$；唯有利用双折射晶体满足动量守恒相位匹配 $k_{2\\omega}=2k_\\omega$（即 $n(2\\omega)=n(\\omega)$），倍频效率方能沿晶长平方累积。',
        proofIdea: '在慢变包络近似下求解含源波动方程，得倍频光强 $I_{2\\omega} \\propto L^2 \\operatorname{sinc}^2(\\Delta k L/2)$，失配时能量在相干长度 $\\pi/\\Delta k$ 内来回振荡无法持续增长。'
      }
    ],
    prerequisites: ['em-optics', 'qm-wave'],
    nextTopics: [],
    historyIds: ['his-laser'],
    milestoneIds: ['his-laser'],
    caseIds: ['case-fiber-laser'],
    labId: 'laser_cavity',
    mapPos: { x: 840, y: 140 },
    researchPrompt: '请结合激光三能级系统（如梅曼红宝石激光器）与四能级系统（如 Nd:YAG）的速率方程，解释为何四能级激光器的泵浦阈值功率可比三能级低几个数量级，并阐述锁模飞秒激光如何将百万条等间距纵模相干锁相成光频梳。'
  },

  // ==================== 3. THERMODYNAMICS (4) ====================
  {
    id: 'thm-laws',
    pillarId: 'thermodynamics',
    level: 1,
    code: 'THM-01',
    title: '热力学四大定律、卡诺循环与自由能判据',
    subtitle: 'Laws of Thermodynamics, Carnot Cycle & Free Energy Potentials',
    tagline: '能量守恒只管收支平衡，熵增定律才握有自然过程不可逆方向与热功转换上限的生杀大权',
    formulaLatex: 'dU = T\\,dS - P\\,dV, \\qquad \\eta_{\\text{Carnot}} = 1 - \\frac{T_C}{T_H}',
    keyEquations: [
      { label: '克劳修斯不等式与熵增原理', latex: '\\oint \\frac{\\delta Q}{T} \\le 0, \\qquad dS \\ge \\frac{\\delta Q}{T}' },
      { label: '四大热力学势勒让德家族', latex: 'F = U - TS, \\quad H = U + PV, \\quad G = U + PV - TS' },
      { label: '麦克斯韦热力学关系举例', latex: '\\left(\\frac{\\partial T}{\\partial V}\\right)_S = -\\left(\\frac{\\partial P}{\\partial S}\\right)_V, \\qquad \\left(\\frac{\\partial S}{\\partial P}\\right)_T = -\\left(\\frac{\\partial V}{\\partial T}\\right)_P' }
    ],
    intuition: '热力学是物理学里最不挑食的宏大理论——哪怕你完全不知道蒸汽是由什么分子组成的，只要承认「永动机不可能」，就能推导出颠扑不破的铁律。第一定律告诉你能量不能凭空造出，但真正卡住工程师脖子的是第二定律：热量像高处的水，只能顺着温差往下流时顺手推动水车做功；想把 $T_H$ 热源的每一焦耳热量全变成功而不向冷源 $T_C$ 排废热，绝对不可能！而在恒温恒压的真实化学与生命世界里，系统自发演化的真正罗盘不是能量最低，而是兼顾降能与增熵的吉布斯自由能 $G=H-TS$ 极小化。',
    theoremSkeleton: [
      {
        name: '卡诺定理（可逆热机效率天花板）',
        statement: '工作于高温热源 $T_H$ 与低温热源 $T_C$ 之间的所有热机，效率均不超过可逆卡诺热机 $\\eta_C = 1 - T_C/T_H$，且一切可逆热机效率彼此相等，与工质种类无关。',
        proofIdea: '反证法：若存在效率超过可逆机的热机 $X$，用 $X$ 产生的功反推可逆卡诺机作制冷机，复合机器将产生“把热量自发从低温传向高温而不引起其他变化”的克劳修斯违背。'
      },
      {
        name: '热力学势勒让德变换与自发方向判据',
        statement: '在恒温恒容下系统平衡态使亥姆霍兹自由能 $F=U-TS$ 取极小；在恒温恒压下使吉布斯自由能 $G=U+PV-TS$ 取极小。',
        proofIdea: '将系统与恒温恒压大热库视为总孤立系，由 $\\Delta S_{\\text{tot}} = \\Delta S - \\frac{\\Delta U + P\\Delta V}{T} \\ge 0$ 直接导出 $\\Delta G = \\Delta U + P\\Delta V - T\\Delta S \\le 0$。'
      }
    ],
    prerequisites: ['mec-newton'],
    nextTopics: ['thm-boltzmann', 'ast-fluid'],
    historyIds: ['his-carnot'],
    milestoneIds: ['his-carnot'],
    caseIds: ['case-carnot-engine'],
    labId: 'carnot_engine',
    mapPos: { x: 105, y: 214 },
    researchPrompt: '请辨析卡诺理想可逆热机「效率最高但输出功率为零」的工程悖论，推导有限时间热力学中的 Curzon-Ahlborn 最大功率效率 $\\eta_{\\text{CA}} = 1 - \\sqrt{T_C/T_H}$，并与现实火电厂、燃气轮机和核电站效率做定量对比。'
  },
  {
    id: 'thm-boltzmann',
    pillarId: 'thermodynamics',
    level: 2,
    code: 'THM-02',
    title: '玻尔兹曼熵、麦克斯韦速率分布与配分函数',
    subtitle: 'Boltzmann Entropy, Maxwell-Boltzmann Distribution & Partition Functions',
    tagline: '把热力学宏大规律还原为微观相空间计数，一只配分函数 $Z$ 即可求导生成全部物态方程',
    formulaLatex: 'S = k_B \\ln \\Omega, \\qquad Z = \\sum_i e^{-\\beta E_i}, \\qquad F = -k_B T \\ln Z',
    keyEquations: [
      { label: '麦克斯韦-玻尔兹曼三维速率分布', latex: 'f(v) = 4\\pi \\left(\\frac{m}{2\\pi k_B T}\\right)^{3/2} v^2 \\exp\\!\\left(-\\frac{mv^2}{2k_B T}\\right)' },
      { label: '配分函数生成内能与能量涨落', latex: '\\langle E \\rangle = -\\frac{\\partial \\ln Z}{\\partial \\beta}, \\qquad \\langle (\\Delta E)^2 \\rangle = \\frac{\\partial^2 \\ln Z}{\\partial \\beta^2} = k_B T^2 C_V' },
      { label: '经典能均分定理与量子费米/玻色分布', latex: '\\langle \\varepsilon_q \\rangle = \\frac{1}{2}k_B T, \\qquad \\bar{n}(\\varepsilon) = \\frac{1}{e^{\\beta(\\varepsilon - \\mu)} \\pm 1}' }
    ],
    intuition: '为什么滴入清水的墨水永不自动聚回一滴？并不是牛顿方程禁止分子原路退回，而是「均匀散开」对应的微观排布方式 $\\Omega$ 比「缩成一团」多出 $10^{10^{20}}$ 个数量级——熵增本质上是系统不可阻挡地滑向概率压倒性最大的宏观态！在恒温环境中，小系统与热库交换能量，高能态被指数惩罚因子 $e^{-E/k_BT}$ 压制，把所有微观态的玻尔兹曼权重加起来就得到配分函数 $Z$：它像一本压缩了系统全部热力学基因的密码本，只需对 $\\ln Z$ 求偏导就能自动吐出压强、内能、熵和比热。',
    theoremSkeleton: [
      {
        name: '正则系综玻尔兹曼分布的微正则推导',
        statement: '与温度为 $T$ 的大热库弱接触的系统处于能量 $E_i$ 微观态的概率严格正比于 $e^{-E_i/(k_B T)}$。',
        proofIdea: '系统取定态 $i$ 时，总孤立系微观态数等于热库剩余能量 $E_{\\text{tot}}-E_i$ 的态数 $\\Omega_R(E_{\\text{tot}}-E_i)$；对 $\\ln \\Omega_R$ 一阶泰勒展开并代入 $\\partial \\ln\\Omega_R/\\partial E = 1/(k_BT)$ 即得指数权重。'
      },
      {
        name: '吉布斯佯谬与全同粒子不可分辨修正',
        statement: '经典理想气体配分函数若忽略粒子全同性，将导致同种气体混合时出现非零混合熵，违背熵的广延性；量子不可分辨性引入 $1/N!$ 因子后得出正确的萨克-特特罗德公式。',
        proofIdea: '计算 $Z_N = Z_1^N / N!$ 并应用斯特林公式 $\\ln N! \\approx N\\ln N - N$，验证 $S(V,N)$ 成为 $(V,N)$ 的一次齐次广延函数。'
      },
      {
        name: '宏观涨落的 $1/\\sqrt{N}$ 律与热力学极限',
        statement: '正则系综中相对能量涨落 $\\sigma_E / \\langle E \\rangle \\propto 1/\\sqrt{N}$，在 $N \\sim 10^{23}$ 时锐利如针，使微正则与正则系综在热力学极限下等价。',
        proofIdea: '由 $\\sigma_E^2 = k_B T^2 C_V$，因 $C_V \\propto N$ 且 $\\langle E \\rangle \\propto N$，比值自然按 $N^{-1/2}$ 趋零（但在临界相变点 $C_V$ 发散时例外）。'
      }
    ],
    prerequisites: ['thm-laws', 'mec-newton'],
    nextTopics: ['thm-qstat', 'thm-phase', 'thm-noneq', 'rel-bh-thermo', 'cnd-band', 'cnd-phonon', 'ast-stellar', 'ast-cosmo'],
    historyIds: ['his-boltzmann', 'his-einstein-bose'],
    milestoneIds: ['his-boltzmann', 'his-einstein-bose'],
    caseIds: ['case-kinetic-vacuum', 'case-bec-superfluid'],
    labId: 'maxwell_gas',
    mapPos: { x: 350, y: 214 },
    researchPrompt: '请从统计力学的最大熵原理出发，说明香农信息熵与玻尔兹曼-吉布斯熵的数学同构性，并解释为何大模型采样中的 Softmax 温度参数 $T$ 与物理学中的正则配分函数拥有完全相同的数学机制。'
  },
  {
    id: 'thm-phase',
    pillarId: 'thermodynamics',
    level: 3,
    code: 'THM-03',
    title: '伊辛模型、自发对称破缺与朗道相变理论',
    subtitle: 'Ising Model, Spontaneous Symmetry Breaking & Landau Phase Transitions',
    tagline: '能量偏向结盟有序，熵偏向各自混乱；跨过临界点，宏观对称性自发破缺并呈现普适标度律',
    formulaLatex: 'H = -J \\sum_{\\langle i,j \\rangle} s_i s_j - h \\sum_i s_i, \\qquad f(m) = f_0 + a(T-T_c)m^2 + b m^4',
    keyEquations: [
      { label: '二维正方晶格昂萨格精确临界温度', latex: '\\frac{k_B T_c}{J} = \\frac{2}{\\ln(1+\\sqrt{2})} \\approx 2.269' },
      { label: '序参量临界指数与关联长度发散', latex: 'm \\sim (T_c - T)^\\beta, \\qquad \\xi \\sim |T - T_c|^{-\\nu}' },
      { label: '平均场自洽磁化方程', latex: 'm = \\tanh\\!\\left(\\frac{zJm + h}{k_B T}\\right)' }
    ],
    intuition: '铁磁体里的每个原子自旋其实并不知道整块磁铁要指向南还是北，它只和身旁的邻居商量「大家对齐能量更低」。高温时热骚动占上风，自旋乱成一锅粥，整体呈现完美的上下对称；可当温度一降到居里点 $T_c$，微观局部涨落忽然在全空间串联起绵延无穷远的「关联长度」，轻轻一丝微扰就会让整块晶体瞬间选边站队、自发打破对称性。更神奇的是重整化群揭示的「普适性」：水沸腾临界点与铁磁相变微观结构天差地别，临界指数却一模一样，只取决于空间维度与序参量对称群！',
    theoremSkeleton: [
      {
        name: '朗道连续相变唯象展开与对称破缺机制',
        statement: '在临界点附近按序参量 $m$ 展开自由能 $f(m)=f_0+a_0(T-T_c)m^2+bm^4$（$b>0$），$T>T_c$ 时极小值在 $m=0$，$T<T_c$ 时演化为双阱势 $m=\\pm\\sqrt{a_0(T_c-T)/(2b)}$。',
        proofIdea: '由系统 $\\mathbb{Z}_2$ 翻转对称性剔除奇次项，求 $\\partial f/\\partial m = 0$ 与二阶导稳定性判据，立刻导出平均场临界指数 $\\beta=1/2, \\gamma=1, \\delta=3$。'
      },
      {
        name: '默明-瓦格纳定理与维度对相变的决定作用',
        statement: '一维短程伊辛模型在任何 $T>0$ 下均无相变；二维伊辛模型存在有限温相变（佩尔斯畴壁论证与昂萨格精确解）；而具有连续对称性的二维短程海森堡模型在 $T>0$ 时无法自发破缺。',
        proofIdea: '在一维链中制造一对畴壁仅需有限能量 $2J$ 却获得 $\\ln N$ 熵增益，自由能 $\\Delta F = 2J - k_BT\\ln N < 0$；而在二维晶格中长度为 $L$ 的闭合畴壁能量 $2JL$ 超过其组合熵，低温下有序态稳定。'
      },
      {
        name: '威耳逊重整化群与普适类解释',
        statement: '通过不断粗粒化（块自旋变换）消除短波自由度，临界点对应重整化群流的不动点，宏观临界指数仅由不动点附近的线性化特征值决定。',
        proofIdea: '在 $T=T_c$ 处关联长度 $\\xi\\to\\infty$，系统呈现自相似标度不变性，微观晶格细节作为「无关算符」在粗粒化流中衰减殆尽。'
      }
    ],
    prerequisites: ['thm-boltzmann', 'qm-spin'],
    nextTopics: ['thm-noneq', 'cnd-mott-spin', 'prt-sm', 'prt-qcd-rg'],
    historyIds: ['his-boltzmann', 'his-bcs'],
    milestoneIds: ['his-boltzmann', 'his-bcs'],
    caseIds: ['case-ising-ferro'],
    labId: 'ising_phase',
    mapPos: { x: 825, y: 214 },
    researchPrompt: '请对比平均场理论与二维伊辛模型昂萨格精确解的临界指数差异（如 $\\beta=1/2$ vs $\\beta=1/8$），说明为何平均场在低维失效，并探讨伊辛模型如何迁移到量子退火机（QUBO 组合优化）与霍普菲尔德神经网络记忆存储。'
  },
  {
    id: 'thm-noneq',
    pillarId: 'thermodynamics',
    level: 4,
    code: 'THM-04',
    title: '涨落耗散定理、布朗运动与非平衡统计',
    subtitle: 'Fluctuation-Dissipation Theorem, Brownian Motion & Nonequilibrium StatMech',
    tagline: '微观分子碰撞既锁死布朗涨落耗散，又经玻尔兹曼方程同时铸就导热、扩散与黏性三大连续介质工程本构',
    formulaLatex: '\\frac{\\partial f}{\\partial t} + \\vec{v}\\cdot\\nabla f + \\frac{\\vec{F}}{m}\\cdot\\nabla_v f = -\\frac{f-f_0}{\\tau}, \\qquad D,\\,\\nu,\\,\\alpha \\sim \\frac{1}{3}v_{\\text{th}}\\ell, \\qquad \\langle \\xi_i(t)\\xi_j(t\') \\rangle = 2\\gamma k_B T\\,\\delta_{ij}\\delta(t-t\')',
    keyEquations: [
      { label: '爱因斯坦-斯莫卢霍夫斯基扩散关系', latex: 'D = \\frac{k_B T}{\\gamma} = \\frac{k_B T}{6\\pi \\eta R}, \\qquad \\langle x^2(t) \\rangle = 2Dt' },
      { label: '玻尔兹曼输运方程（弛豫时间近似 RTA）与平均自由程', latex: '\\frac{\\partial f}{\\partial t} + \\vec{v}\\cdot\\nabla f + \\frac{\\vec{F}}{m}\\cdot\\nabla_v f = -\\frac{f - f_0}{\\tau}, \\qquad \\ell = v_{\\text{th}}\\tau' },
      { label: '三大宏观连续介质输运本构律与统一分子动理论标度', latex: '\\vec{q} = -k\\nabla T, \\quad \\vec{J} = -D\\nabla n, \\quad \\tau_{xy} = \\mu\\frac{\\partial u_x}{\\partial y}, \\qquad D,\\,\\nu,\\,\\alpha \\sim \\frac{1}{3}v_{\\text{th}}\\ell' },
      { label: '福克-普朗克概率密度演化方程', latex: '\\frac{\\partial P}{\\partial t} = -\\nabla\\cdot\\left(\\frac{\\vec{F}}{\\gamma}P\\right) + D\\nabla^2 P' },
      { label: '雅辛斯基非平衡功恒等式与连续介质克努森边界', latex: '\\left\\langle e^{-\\beta W} \\right\\rangle = e^{-\\beta \\Delta F}, \\qquad \\mathrm{Kn} = \\frac{\\ell}{L} \\ll 0.1 \\; (\\text{连续介质成立判据})' }
    ],
    intuition: '把一粒花粉放进静止的水里，水分子每秒上万亿次轰击既在宏观上造成迎头阻滞（耗散 $\\gamma$），又在微观上施加随机踢动（涨落 $\\xi$），爱因斯坦与朗之万证明两者同源共生（$D=k_BT/\\gamma$）。把视野从单颗花粉放大到工程流体与芯片散热，非平衡统计更架起了微观动力学通往连续介质工程的宏伟桥梁：傅里叶导热律 $\\vec{q}=-k\\nabla T$、菲克扩散律 $\\vec{J}=-D\\nabla n$ 与牛顿黏性剪切律 $\\tau_{xy}=\\mu\\partial_y u_x$ 绝非三条互不相干的经验公式，而是同一条玻尔兹曼输运方程在弛豫时间近似下的统一产物！无论是输运热量、粒子还是横向动量，本质都是分子在一次碰撞平均自由程 $\\ell = v_{\\text{th}}\\tau$ 内跨梯度搬运物理量，因此三者扩散率共享普适标度 $D,\\nu,\\alpha \\sim \\frac{1}{3}v_{\\text{th}}\\ell$；一旦器件尺度缩窄到令克努森数 $\\mathrm{Kn}=\\ell/L \\gtrsim 0.1$，局部连续介质本构瞬间瓦解，必须回归玻尔兹曼分子动理论——这正是现代芯片微通道液冷与稀薄流工程的理论基石。',
    theoremSkeleton: [
      {
        name: '爱因斯坦关系与涨落-耗散定理（FDT）',
        statement: '线性响应区中，系统对外界微扰的耗散系数（如电阻、粘滞阻尼、响应函数虚部）严格正比于平衡态下相应物理量的自相关热涨落谱密度。',
        proofIdea: '求解朗之万方程得速度平方期望 $\\langle v^2(t)\\rangle$，令 $t\\to\\infty$ 必须收敛到能均分定理 $k_B T/m$，由此锁死噪声强度 $2\\gamma k_B T$ 并推导出奈奎斯特-约翰逊电路热噪声公式。'
      },
      {
        name: '玻尔兹曼输运方程与三大宏观连续介质本构律统一推导',
        statement: '在弛豫时间近似 $\\frac{\\partial f}{\\partial t} + \\vec{v}\\cdot\\nabla f + \\frac{\\vec{F}}{m}\\cdot\\nabla_v f = -\\frac{f-f_0}{\\tau}$ 下，对近局域平衡分布作一阶梯度展开 $f\\approx f_0 - \\tau\\vec{v}\\cdot\\nabla f_0$，分别取能量、粒子数与动量速度矩，即可由同一平均自由程 $\\ell=v_{\\text{th}}\\tau$ 同时导出傅里叶导热定律 $\\vec{q}=-k\\nabla T$、菲克扩散定律 $\\vec{J}=-D\\nabla n$ 与牛顿黏性剪切律 $\\tau_{xy}=\\mu\\partial_y u_x$，三者输运扩散率满足统一标度 $D,\\nu,\\alpha \\sim \\frac{1}{3}v_{\\text{th}}\\ell$。',
        proofIdea: '利用三维各向同性平均 $\\langle v_i v_j\\rangle = \\frac{1}{3}v_{\\text{th}}^2\\delta_{ij}$，将任一守恒量 $\\Phi$ 的通量写为 $J_\\Phi = -\\tau\\langle v_z^2\\rangle\\partial_z(n\\bar{\\Phi}) = -\\frac{1}{3}v_{\\text{th}}\\ell\\,\\partial_z(n\\bar{\\Phi})$；取 $\\Phi=\\{1, m u_x, c_v T\\}$ 即分别导出扩散系数 $D=\\frac{1}{3}v_{\\text{th}}\\ell$、动力黏度 $\\mu=\\frac{1}{3}\\rho v_{\\text{th}}\\ell$（$\\nu=\\mu/\\rho$）与热导率 $k=\\frac{1}{3}\\rho c_v v_{\\text{th}}\\ell$（$\\alpha=k/(\\rho c_p)$），并解释了稀薄气体普朗特数 $\\mathrm{Pr}=\\nu/\\alpha\\sim O(1)$ 与黏度不随压强变化的经典预言。'
      },
      {
        name: '克努森数（Kn）与连续介质假设失效边界',
        statement: '傅里叶、菲克、牛顿黏性本构与纳维-斯托克斯方程成立的根本前提是克努森数 $\\mathrm{Kn} = \\ell/L \\ll 1$；当 $\\mathrm{Kn} \\gtrsim 0.1$ 时（微纳米芯片热点声子弹道传热、微流控通道或高空稀薄流），局部热平衡瓦解，连续介质梯度本构失效。',
        proofIdea: '查普曼-恩斯科格（Chapman-Enskog）渐近展开的小参数正是 $\\mathrm{Kn}=\\ell/L$：零阶给出无黏欧拉方程，一阶给出含傅里叶与牛顿黏性的纳维-斯托克斯方程；当 $0.01\\lesssim\\mathrm{Kn}\\lesssim 0.1$ 时壁面出现速度滑移与温度跳跃，当 $\\mathrm{Kn}\\gtrsim 0.1$ 时展开发散，必须直接求解玻尔兹曼方程或蒙特卡洛分子模拟（DSMC）。'
      },
      {
        name: '昂萨格倒易关系（Onsager Reciprocal Relations）',
        statement: '近平衡线性非平衡热力学中，交叉输运系数矩阵（如热电塞贝克效应与珀尔帖效应系数）满足对称性 $L_{ij} = L_{ji}$（存在磁场时 $L_{ij}(\\vec{B}) = L_{ji}(-\\vec{B})$）。',
        proofIdea: '基于微观动力学方程的时间反演对称性（细致平衡），结合宏观涨落衰减服从同一线性输运定律的回归假设推导而出。'
      },
      {
        name: '雅辛斯基等式与克鲁克斯涨落定理',
        statement: '对远离平衡态的任意驱动协议，热力学第二定律 $\\langle W\\rangle \\ge \\Delta F$ 其实是精确等式 $\\langle e^{-\\beta W}\\rangle = e^{-\\beta\\Delta F}$ 经琴生不等式放缩后的推论。',
        proofIdea: '在微尺度单分子拉伸中，极少数“瞬时逆熵”轨迹虽然罕见，却在指数加权 $e^{-\\beta W}$ 中贡献关键权重，实验已用光镊拉伸 RNA 发夹结构精确验证。'
      }
    ],
    prerequisites: ['thm-boltzmann', 'thm-phase', 'mec-chaos'],
    nextTopics: ['ast-nonlinear'],
    historyIds: ['his-boltzmann', 'his-einstein-sr'],
    milestoneIds: ['his-boltzmann', 'his-einstein-sr'],
    caseIds: ['case-kinetic-vacuum', 'case-ising-ferro'],
    labId: 'brownian_fdt',
    mapPos: { x: 1070, y: 214 },
    researchPrompt: '请从玻尔兹曼弛豫时间方程推导傅里叶导热、菲克扩散与牛顿黏性的统一标度 $D,\\nu,\\alpha\\sim\\frac{1}{3}v_{\\text{th}}\\ell$，分析克努森数 $\\mathrm{Kn}=\\ell/L\\gtrsim 0.1$ 如何划定 AI 芯片微通道液冷与纳米声子传热的连续介质失效边界，并探讨朗之万/福克-普朗克方程与生成式 AI 扩散模型的数学同构。'
  },
  {
    id: 'thm-qstat',
    pillarId: 'thermodynamics',
    level: 3,
    code: 'THM-05',
    title: '黑体辐射、费米海与玻色-爱因斯坦凝聚',
    subtitle: 'Blackbody Radiation, Fermi Sea & Bose-Einstein Condensation',
    tagline: '当热德布罗意波长重叠，全同粒子的量子统计分化为孤傲撑起金属与星体的费米海，以及万众合一的超流凝聚',
    formulaLatex: '\\bar{n}(\\varepsilon) = \\frac{1}{e^{\\beta(\\varepsilon - \\mu)} \\pm 1}, \\qquad \\frac{N_0}{N} = 1 - \\left(\\frac{T}{T_c}\\right)^{3/2} \\quad (T < T_c)',
    keyEquations: [
      { label: '普朗克黑体辐射谱与斯特藩-玻尔兹曼律', latex: 'u(\\nu, T) = \\frac{8\\pi h \\nu^3}{c^3}\\frac{1}{e^{h\\nu/(k_B T)} - 1}, \\qquad j^* = \\sigma T^4' },
      { label: '三维费米能与零温费米简并压', latex: 'E_F = \\frac{\\hbar^2}{2m}(3\\pi^2 n)^{2/3}, \\qquad P_F = \\frac{2}{5} n E_F = \\frac{(3\\pi^2)^{2/3}\\hbar^2}{5m}n^{5/3}' },
      { label: '玻色-爱因斯坦凝聚临界温度与相空间密度判据', latex: 'k_B T_c = \\frac{2\\pi\\hbar^2}{m}\\left(\\frac{n}{\\zeta(3/2)}\\right)^{2/3}, \\qquad n\\lambda_{\\text{dB}}^3 \\ge \\zeta(3/2) \\approx 2.612' }
    ],
    intuition: '高温稀薄时，原子彼此离得很远，经典麦克斯韦统计运转良好；可一旦降温到极冷或把密度压到极高，每个粒子的热德布罗意波长 $\\lambda_{\\text{dB}} = h/\\sqrt{2\\pi m k_B T}$ 彼此交叠，微观世界的“身份政治”骤然撕裂成两大阵营！半整数自旋的费米子（电子、中子）被泡利不相容原理禁止共居一室，哪怕降到绝对零度也被迫从低到高层层填满「费米海」，爆发出撑住金属体积与白矮星的恐怖简并压；而整数自旋的玻色子（光子、${}^{87}\\text{Rb}$ 原子）天生偏爱扎堆，降温越过临界点 $T_c$ 后，激发态容量饱和，成千上万颗原子齐刷刷坍缩进同一个零动量基态波函数，化作肉眼可见的巨型宏观“超原子”（BEC）与无粘滞超流体！',
    theoremSkeleton: [
      {
        name: '普朗克量子统计彻底消除经典黑体紫外灾难',
        statement: '零化学势的光子气体服从玻色-爱因斯坦分布 $\\bar{n}(\\omega) = (e^{\\hbar\\omega/k_BT}-1)^{-1}$；在高频 $\\hbar\\omega \\gg k_BT$ 处呈指数衰减，全频积分给出有限总辐射能流 $j^* = \\sigma T^4$ 与维恩位移律 $\\lambda_{\\max}T = \\text{const}$。',
        proofIdea: '将电磁腔三维态密度 $g(\\omega) = \\frac{V\\omega^2}{\\pi^2 c^3}$ 乘以平均每模能量 $\\hbar\\omega/(e^{\\hbar\\omega/k_BT}-1)$，低频泰勒展开还原瑞利-金斯律，全频换元积分得 $\\int_0^\\infty x^3/(e^x-1)\\,dx = \\pi^4/15$。'
      },
      {
        name: '索末菲低温费米海展开与电子比热线性律',
        statement: '金属中室温 $T \\ll T_F \\sim 10^4\\,\\text{K}$，绝大多数深埋费米海内部的电子被泡利原理锁死无法吸热，仅有费米面附近宽约 $k_B T$ 薄壳层内的电子可参与热激发，导致电子比热 $C_{V,e} = \\frac{\\pi^2}{2}N k_B (T/T_F) \\propto T$。',
        proofIdea: '对费米-狄拉克分布的导数 $-\\partial f/\\partial\\varepsilon$（在 $\\varepsilon=E_F$ 处的尖锐 $\\delta$ 峰）施行索末菲渐近展开，化解了经典能均分定理预言金属电子比热过大百倍的历史疑难。'
      },
      {
        name: '三维理想玻色气体的宏观基态凝聚相变',
        statement: '三维空间中激发态最大容纳粒子数 $N_{\\text{ex}}^{\\max}(T) = V\\lambda_{\\text{dB}}^{-3}\\zeta(3/2)$ 随降温趋零；当 $T < T_c$ 时化学势 $\\mu\\to 0^-$，多出的粒子数 $N_0 = N[1-(T/T_c)^{3/2}]$ 全部宏观占据 $\\vec{k}=0$ 单一量子基态。',
        proofIdea: '在将离散求和转为连续积分时，三维态密度 $g(\\varepsilon)\\propto\\sqrt{\\varepsilon}$ 在 $\\varepsilon=0$ 处权重为零，故必须显式分离基态项 $N_0 = (e^{-\\beta\\mu}-1)^{-1}$，由此自然涌现临界温度 $T_c$。'
      }
    ],
    prerequisites: ['thm-boltzmann', 'qm-wave'],
    nextTopics: [],
    historyIds: ['his-planck', 'his-einstein-bose'],
    milestoneIds: ['his-planck', 'his-einstein-bose'],
    caseIds: ['case-bec-superfluid'],
    labId: 'quantum_stats_bec',
    mapPos: { x: 590, y: 214 },
    researchPrompt: '请比较二维与三维均匀理想玻色气体在 $T>0$ 时能否发生玻色-爱因斯坦凝聚（考察积分 $\\int_0^\\infty \\frac{\\varepsilon^{d/2-1}}{e^{\\beta\\varepsilon}-1}d\\varepsilon$ 在低能处的收敛性），并解释为何外加谐振子磁光阱改变态密度后在二维也能实现 BEC。'
  },

  // ==================== 4. RELATIVITY (4) ====================
  {
    id: 'rel-special',
    pillarId: 'relativity',
    level: 2,
    code: 'REL-01',
    title: '狭义相对论、洛伦兹变换与质能等价',
    subtitle: 'Special Relativity, Lorentz Transformations & Mass-Energy Equivalence',
    tagline: '当真空光速成为所有惯性观察者的绝对刻度，同时性瓦解，时间与空间熔铸为闵可夫斯基时空',
    formulaLatex: 'ds^2 = -c^2 dt^2 + dx^2 + dy^2 + dz^2, \\qquad E^2 = (pc)^2 + (mc^2)^2',
    keyEquations: [
      { label: '洛伦兹时空坐标变换', latex: 'x\' = \\gamma(x - vt), \\quad t\' = \\gamma\\!\\left(t - \\frac{vx}{c^2}\\right), \\quad \\gamma = \\frac{1}{\\sqrt{1 - v^2/c^2}}' },
      { label: '动钟变慢与动尺收缩', latex: '\\Delta t = \\gamma \\Delta \\tau, \\qquad L = \\frac{L_0}{\\gamma}' },
      { label: '相对论速度叠加公式', latex: 'u = \\frac{u\' + v}{1 + u\' v / c^2}' }
    ],
    intuition: '麦克斯韦方程组算出的真空光速 $c$ 里压根没有出现「相对谁的速度」，迈克尔逊-莫雷干涉实验也彻底宣告以太漂移不存在。爱因斯坦把这一危机反手变成公理：既然光速对谁都一样，那就只能牺牲牛顿的「绝对时间」与「绝对空间」！把时间乘上 $c$ 并入四维闵可夫斯基时空，惯性系切换就不再是简单的平移，而是保持时空间隔 $s^2$ 与光锥不变的双曲旋转——高速飞行的宇宙射线 μ 子之所以能穿透大气层抵达地面，正是因为在地球人眼里它的衰变时钟变慢了，而在 μ 子眼里大气层厚度收缩了。',
    theoremSkeleton: [
      {
        name: '由相对性原理与光速不变导出洛伦兹变换',
        statement: '满足线性均匀性、惯性系互易性及真空光速 $c$ 不变的时空坐标变换唯一为洛伦兹群 $SO^+(1,3)$ 元素。',
        proofIdea: '利用光线世界线 $x = \\pm ct$ 映射至 $x\' = \\pm ct\'$ 得出 $x\' - ct\' = \\lambda(x - ct)$ 与 $x\' + ct\' = \\mu(x + ct)$，结合相对速度 $v$ 与对称性定出 $\\lambda\\mu = 1$ 与因子 $\\gamma$。'
      },
      {
        name: '四维动量模长不变与质能关系 $E^2=(pc)^2+(mc^2)^2$',
        statement: '定义四动量 $p^\\mu = m\\frac{dx^\\mu}{d\\tau} = (E/c, \\vec{p})$，其闵可夫斯基模方 $p_\\mu p^\\mu = -m^2 c^2$ 为洛伦兹标量，静止时给出 $E_0 = mc^2$。',
        proofIdea: '从四速度满足 $u_\\mu u^\\mu = -c^2$ 直接两边乘以静质量平方 $m^2$；低速展开 $E = \\gamma mc^2 \\approx mc^2 + \\frac{1}{2}mv^2$ 无缝衔接牛顿动能，并自然涵盖零静质量光子 $E=pc$。'
      }
    ],
    prerequisites: ['mec-newton', 'em-maxwell'],
    nextTopics: ['rel-tensor', 'prt-nuclear'],
    historyIds: ['his-michelson', 'his-einstein-sr'],
    milestoneIds: ['his-michelson', 'his-einstein-sr'],
    caseIds: ['case-gps-blackhole', 'case-tokamak-fusion'],
    labId: 'lorentz_boost',
    mapPos: { x: 210, y: 288 },
    researchPrompt: '请从闵可夫斯基时空图与固有时间积分 $\\tau = \\int \\sqrt{1 - v^2/c^2}\\,dt$ 彻底剖析双生子佯谬，解释为何「折返者更年轻」并非取决于加速瞬间的力，而是类时世界线在伪欧几何中的“直线最长”性质。'
  },
  {
    id: 'rel-tensor',
    pillarId: 'relativity',
    level: 3,
    code: 'REL-02',
    title: '四维时空张量、能动张量与协变电动力学',
    subtitle: 'Four-Tensors, Stress-Energy Tensor & Covariant Electrodynamics',
    tagline: '电场与磁场本是同一反对称二阶张量的不同切片，物理定律必须写成与坐标系无关的张量方程',
    formulaLatex: '\\partial_\\mu F^{\\mu\\nu} = \\mu_0 J^\\nu, \\qquad \\partial_\\mu T^{\\mu\\nu} = -F^{\\nu\\lambda} J_\\lambda',
    keyEquations: [
      { label: '电磁场强张量矩阵与洛伦兹不变量', latex: 'F_{\\mu\\nu}F^{\\mu\\nu} = 2\\!\\left(B^2 - \\frac{E^2}{c^2}\\right), \\qquad \\tilde{F}_{\\mu\\nu}F^{\\mu\\nu} = -\\frac{4}{c}\\vec{E}\\cdot\\vec{B}' },
      { label: '协变洛伦兹力方程', latex: '\\frac{dp^\\mu}{d\\tau} = q F^{\\mu\\nu} u_\\nu' },
      { label: '电磁场对称能量动量张量', latex: 'T^{\\mu\\nu} = \\frac{1}{\\mu_0}\\left(F^{\\mu\\alpha}F^\\nu{}_\\alpha - \\frac{1}{4}\\eta^{\\mu\\nu}F_{\\alpha\\beta}F^{\\alpha\\beta}\\right)' }
    ],
    intuition: '在一个观察者眼里明明是纯静电场，另一个擦肩而过的观察者却测出了磁场——难道物理实在随观察者心情改变吗？当然不！这就像从正面看一根筷子是圆点、从侧面看是长条：电场 $\\vec{E}$ 和磁场 $\\vec{B}$ 只是同一个四维反对称张量 $F^{\\mu\\nu}$ 投影在时间和空间坐标轴上的不同分量。用张量语法重写后，原本四条麦克斯韦方程骤然浓缩成两行极其冷峻优雅的协变式，而所有能量密度、能流、动量流和麦克斯韦应力全被打包进对称能动张量 $T^{\\mu\\nu}$——它也是引力的真正源泉。',
    theoremSkeleton: [
      {
        name: '电磁场的相对论统一与不变量分类',
        statement: '在不同惯性系下 $\\vec{E}, \\vec{B}$ 相互混合，但 $B^2 - E^2/c^2$ 与 $\\vec{E}\\cdot\\vec{B}$ 严格为洛伦兹标量；纯电磁波满足双不变量同时为零。',
        proofIdea: '利用场强张量变换律 $F\'^{\\mu\\nu} = \\Lambda^\\mu{}_\\alpha \\Lambda^\\nu{}_\\beta F^{\\alpha\\beta}$ 及度规 $\\eta_{\\mu\\nu}$、列维-奇维塔张量 $\\epsilon_{\\mu\\nu\\rho\\sigma}$ 的洛伦兹不变性直接缩并验证。'
      },
      {
        name: '电荷守恒作为反对称张量方程的代数恒等式',
        statement: '由 $\\partial_\\mu F^{\\mu\\nu} = \\mu_0 J^\\nu$ 两边再求四散度 $\\partial_\\nu$，因 $F^{\\mu\\nu}=-F^{\\nu\\mu}$ 而 $\\partial_\\mu\\partial_\\nu$ 对称，自动强迫 $\\partial_\\nu J^\\nu = 0$。',
        proofIdea: '利用对称张量与反对称张量全缩并恒等于零的纯代数性质，展现麦克斯韦结构内置的规范一致性。'
      }
    ],
    prerequisites: ['rel-special', 'em-maxwell', 'mec-lagrange'],
    nextTopics: ['rel-gr', 'em-gauge', 'prt-qft'],
    historyIds: ['his-maxwell', 'his-einstein-sr'],
    milestoneIds: ['his-maxwell', 'his-einstein-sr'],
    caseIds: ['case-antenna-radar'],
    labId: 'em_tensor_boost',
    mapPos: { x: 465, y: 288 },
    researchPrompt: '请演示如何从单根静止无限长载流导线中正负电荷在不同惯性系下的洛伦兹长度收缩差异，直接推导出“磁力本质上是静电力的相对论效应”，并展示 $F^{\\mu\\nu}$ 张量变换如何一步到位给出相同结果。'
  },
  {
    id: 'rel-gr',
    pillarId: 'relativity',
    level: 3,
    code: 'REL-03',
    title: '等效原理、爱因斯坦场方程与史瓦西黑洞',
    subtitle: 'Equivalence Principle, Einstein Field Equations & Schwarzschild Black Holes',
    tagline: '自由落体抹平局部引力，引力不再是穿越空间的力，而是时空度规自身的黎曼曲率',
    formulaLatex: 'G_{\\mu\\nu} + \\Lambda g_{\\mu\\nu} = \\frac{8\\pi G}{c^4} T_{\\mu\\nu}, \\qquad r_s = \\frac{2GM}{c^2}',
    keyEquations: [
      { label: '史瓦西球对称真空时空度规', latex: 'ds^2 = -\\left(1-\\frac{r_s}{r}\\right)c^2dt^2 + \\left(1-\\frac{r_s}{r}\\right)^{-1}dr^2 + r^2 d\\Omega^2' },
      { label: '自由粒子弯曲时空测地线方程', latex: '\\frac{d^2 x^\\mu}{d\\tau^2} + \\Gamma^\\mu_{\\alpha\\beta}\\frac{dx^\\alpha}{d\\tau}\\frac{dx^\\beta}{d\\tau} = 0' },
      { label: '光子有效势与引力红移', latex: 'V_{\\text{eff}}(r) = \\frac{L^2}{r^2}\\left(1-\\frac{r_s}{r}\\right), \\qquad \\frac{\\nu_{\\infty}}{\\nu_r} = \\sqrt{1 - \\frac{r_s}{r}}' }
    ],
    intuition: '爱因斯坦一生「最幸福的念头」极其简单：关在自由下落电梯里的人感受不到自己的体重，失重漂浮就像身处遥远星际真空——引力在局部竟然可以通过加速参考系完全抹去！但站在整个地球尺度，南北两极同时下落的苹果会彼此靠拢，这种无法消除的「潮汐拉伸」正暴露了时空内在的弯曲。于是星球不再发出一根看不见的绳子拽着行星，而是把周围的时空床单压出凹陷；行星与星光都只是老老实实地沿着弯曲时空里最直的测地线前行。一旦质量被压进史瓦西半径 $r_s$ 以内，连光锥都会彻底向内倾倒，造就只进不出的黑洞视界。',
    theoremSkeleton: [
      {
        name: '爱因斯坦-希尔伯特作用量导出引力场方程',
        statement: '对几何作用量 $S_{\\text{EH}} = \\frac{c^4}{16\\pi G}\\int R\\sqrt{-g}\\,d^4x$ 与物质作用量关于度规逆 $g^{\\mu\\nu}$ 变分，唯一导出满足比安基恒等式 $\\nabla^\\mu G_{\\mu\\nu} = 0$ 的爱因斯坦场方程。',
        proofIdea: '计算 $\\delta R_{\\mu\\nu}$ 化为边界全散度项，结合 $\\delta\\sqrt{-g} = -\\frac{1}{2}\\sqrt{-g}g_{\\mu\\nu}\\delta g^{\\mu\\nu}$ 得出 $G_{\\mu\\nu} = R_{\\mu\\nu} - \\frac{1}{2}Rg_{\\mu\\nu} = \\frac{8\\pi G}{c^4}T_{\\mu\\nu}$。'
      },
      {
        name: '史瓦西黑洞光子球与引力透镜偏折',
        statement: '史瓦西时空在 $r = 1.5 r_s$ 处存在不稳定光子圆轨道（光子球），临界碰撞参数 $b_c = \\frac{3\\sqrt{3}}{2}r_s$ 决定黑洞阴影半径；弱场掠过太阳边缘的光线偏折角 $\\Delta\\phi = \\frac{4GM}{c^2 b}$，恰好为牛顿预言的两倍。',
        proofIdea: '对光子有效势 $V_{\\text{eff}}(r) = \\frac{1}{r^2}(1-r_s/r)$ 求极值即得 $r=3r_s/2$ 与 $b_c$，1919 年爱丁顿日全食观测与 2019 年 EHT 视界望远镜黑洞照片跨世纪印证了这一几何预言。'
      },
      {
        name: 'GPS 卫星相对论双钟差补偿验证',
        statement: 'GPS 卫星因高速运动产生狭义时间膨胀 $-7.2\\,\\mu\\text{s}/\\text{天}$，同时因处于较浅引力势井产生广义引力蓝移 $+45.8\\,\\mu\\text{s}/\\text{天}$，净快 $+38.6\\,\\mu\\text{s}/\\text{天}$。',
        proofIdea: '利用弱场度规 $d\\tau/dt \\approx 1 - \\frac{GM}{rc^2} - \\frac{v^2}{2c^2}$ 对比地面与 $20200\\,\\text{km}$ 轨道钟率；若不修正，定位误差每天漂移超 $11\\,\\text{km}$。'
      }
    ],
    prerequisites: ['rel-tensor', 'mec-lagrange'],
    nextTopics: ['rel-gw', 'rel-bh-thermo', 'ast-cosmo'],
    historyIds: ['his-einstein-gr'],
    milestoneIds: ['his-einstein-gr'],
    caseIds: ['case-gps-blackhole', 'case-eht-kerr'],
    labId: 'blackhole_lens',
    mapPos: { x: 710, y: 288 },
    researchPrompt: '请从史瓦西度规出发，推导 $r=r_s$ 仅为坐标奇点而非真实曲率奇点（可由克雷奇曼标量 $R_{\\mu\\nu\\rho\\sigma}R^{\\mu\\nu\\rho\\sigma} = 48 G^2 M^2/(c^4 r^6)$ 与克鲁斯卡尔坐标系证明），并阐明视界附近霍金辐射的物理机制。'
  },
  {
    id: 'rel-gw',
    pillarId: 'relativity',
    level: 4,
    code: 'REL-04',
    title: '弱场线性引力波、四极辐射与并合啁啾',
    subtitle: 'Linearized Gravitational Waves, Quadrupole Formula & Binary Chirp',
    tagline: '时空并非僵硬舞台而是弹性织物，双黑洞狂舞旋进激起以光速传播的横四极时空涟漪',
    formulaLatex: '\\Box \\bar{h}_{\\mu\\nu} = -\\frac{16\\pi G}{c^4} T_{\\mu\\nu}, \\qquad h_{ij}^{\\text{TT}} = \\frac{2G}{c^4 r}\\ddot{I}_{ij}^{\\text{TT}}(t - r/c)',
    keyEquations: [
      { label: '引力波四极辐射总功率', latex: 'P_{\\text{GW}} = \\frac{G}{5c^5}\\left\\langle \\dddot{Q}_{ij}\\dddot{Q}^{ij} \\right\\rangle' },
      { label: '双星啁啾质量与频率演化律', latex: '\\mathcal{M}_c = \\frac{(m_1 m_2)^{3/5}}{(m_1 + m_2)^{1/5}}, \\qquad \\frac{df}{dt} = \\frac{96}{5}\\pi^{8/3}\\left(\\frac{G\\mathcal{M}_c}{c^3}\\right)^{5/3} f^{11/3}' },
      { label: '两种横无迹（TT）偏振潮汐应变', latex: '\\frac{\\delta L}{L} = \\frac{1}{2} h_+(t) \\quad (\\text{“+” 偏振与 “}\\times\\text{” 偏振夹角 } 45^\\circ)' }
    ],
    intuition: '电磁波可以由振荡的电偶极子辐射出来，为什么引力波却没有单极和偶极辐射？因为宇宙中质量恒正且动量守恒，任何孤立系统的质量单极矩不变、质量偶极矩二阶导数恒为零，因此引力波最低阶只能由非球对称的「质量四极矩加速变化」激起——这决定了引力波极其微弱，唯有双黑洞或双中子星以近半光速贴身绕转时才足以震颤时空。随着轨道能量被辐射带走，双星越靠越近、转得越来越快，发出的应变信号频率与振幅同步飙升，谱出一声清脆的宇宙「啁啾」（Chirp），最终并合归于铃宕沉寂。',
    theoremSkeleton: [
      {
        name: '线性化引力场方程与横向无迹（TT）规范',
        statement: '将弱引力场写成平直度规微扰 $g_{\\mu\\nu} = \\eta_{\\mu\\nu} + h_{\\mu\\nu}$（$|h|\\ll 1$），采用调和规范 $\\partial^\\mu \\bar{h}_{\\mu\\nu}=0$ 后爱因斯坦方程直接化为光速波动方程 $\\Box \\bar{h}_{\\mu\\nu}=0$。',
        proofIdea: '保留黎曼张量中关于 $h_{\\mu\\nu}$ 的线性项，在真空区域利用剩余规范自由度把 10 个度规分量消减为仅剩 2 个物理独立自由度 $h_+, h_\\times$，对应自旋为 2 的引力子。'
      },
      {
        name: '双致密星旋进啁啾波形与标准汽笛测距',
        statement: '从引力波瞬时频率 $f(t)$ 与扫频速率 $\\dot{f}$ 可直接读取啁啾质量 $\\mathcal{M}_c$，再结合观测应变振幅 $h \\propto \\mathcal{M}_c^{5/3} f^{2/3} / d_L$ 可不依赖宇宙距离阶梯直接测出光度距离 $d_L$。',
        proofIdea: '令开普勒双星轨道能量损失率 $-dE_{\\text{orb}}/dt$ 等于四极辐射功率 $P_{\\text{GW}}$，积分得 $f(t) \\propto (t_c - t)^{-3/8}$；2015 年 GW150914 与 2017 年双中子星 GW170817 开启了多信使引力波天文学。'
      }
    ],
    prerequisites: ['rel-gr', 'em-optics'],
    nextTopics: [],
    historyIds: ['his-einstein-gr', 'his-bell-ligo'],
    milestoneIds: ['his-einstein-gr', 'his-bell-ligo'],
    caseIds: ['case-gw-cosmo', 'case-ligo-interferometer'],
    labId: 'gw_chirp',
    mapPos: { x: 945, y: 288 },
    researchPrompt: '请推导为何引力波在通过 LIGO 两垂直臂时能产生可测的光程差（注意辨析“激光波长也被拉伸为何仍能测出信号”的经典误区），并讨论空间引力波探测器 LISA/太极如何填补毫赫兹低频引力波窗口。'
  },
  {
    id: 'rel-bh-thermo',
    pillarId: 'relativity',
    level: 4,
    code: 'REL-05',
    title: '克尔旋转黑洞、能层拖拽与霍金辐射热力学',
    subtitle: 'Kerr Rotating Black Holes, Frame Dragging & Hawking Thermodynamics',
    tagline: '旋转黑洞拖着时空化作漩涡能层，全息面积熵与 [G_N]=M⁻² 不可重整化更直指量子引力 UV 完备边界',
    formulaLatex: 'S_{\\text{BH}} = \\frac{k_B c^3 A}{4 G \\hbar} = \\frac{k_B A}{4\\ell_P^2}, \\qquad T_H = \\frac{\\hbar \\kappa}{2\\pi k_B c} = \\frac{\\hbar c^3}{8\\pi G M k_B}',
    keyEquations: [
      { label: '克尔黑洞事件视界与赤道静界（能层边界）', latex: 'r_{\\pm} = M_g \\pm \\sqrt{M_g^2 - a^2}, \\qquad r_{\\text{ergo}}(\\theta) = M_g + \\sqrt{M_g^2 - a^2\\cos^2\\theta}' },
      { label: '参考系拖拽角速度与黑洞力学第一定律', latex: '\\omega_{\\text{FD}} = -\\frac{g_{t\\phi}}{g_{\\phi\\phi}}, \\qquad dM\\,c^2 = \\frac{\\kappa c^2}{8\\pi G}dA + \\Omega_H dJ' },
      { label: '黑洞霍金蒸发功率与寿命标度律', latex: 'P_H = \\frac{\\hbar c^6}{15360\\pi G^2 M^2}, \\qquad \\tau_{\\text{evap}} \\propto M^3' },
      { label: '引力有效场论展开与牛顿常数负质量量纲', latex: 'S_{\\text{grav}}^{\\text{EFT}} = \\int d^4x\\sqrt{-g}\\left(\\frac{M_P^2}{2}R + c_1 R^2 + c_2 R_{\\mu\\nu}R^{\\mu\\nu} + \\frac{c_3}{M_P^2}R^3 + \\cdots\\right), \\qquad [G_N] = M^{-2}' },
      { label: '全息面积熵与 Ryu-Takayanagi 纠缠熵公式', latex: 'S_{\\text{BH}} = \\frac{k_B A}{4\\ell_P^2}, \\qquad S_A = \\frac{\\operatorname{Area}(\\gamma_A)}{4 G_N} \\quad (\\text{AdS/CFT 体-边全息纠缠})' }
    ],
    intuition: '塌缩恒星的角动量被锁进克尔黑洞后，黑洞像狂暴的宇宙搅拌机把周围时空拖成漩涡（能层参考系拖拽），允许彭罗斯过程从自转中合法提取高达 $29.3\\%$ 静质能。而在视界边缘，弯曲时空量子场令黑洞按温度 $T_H$ 发出霍金辐射，并将引力 $G$、光速 $c$、量子 $\\hbar$ 与热力学 $k_B$ 熔入贝肯斯坦-霍金熵 $S_{\\text{BH}} = \\frac{k_B c^3 A}{4G\\hbar} = \\frac{k_B A}{4\\ell_P^2}$——它反常地按二维视界「面积」而非三维体积标度，直接催生了全息原理与 Ryu-Takayanagi 纠缠熵公式 $S_A = \\operatorname{Area}(\\gamma_A)/(4G_N)$。与此同时，以有效场论视角审视引力会立刻看穿量子引力的核心症结：牛顿常数带有负质量量纲 $[G_N]=M^{-2}$，这决定爱因斯坦-希尔伯特作用量在 $E\\ll M_P=\\sqrt{\\hbar c/G_N}$ 时仍是严格可算的低能有效场论（引力 EFT），但微扰展开每高一圈都要引入新的高维曲率抵消项，在普朗克能标 $M_P\\approx 1.22\\times 10^{19}\\,\\text{GeV}$ 彻底不可重整化。面对这一 UV 完备危机，当前三条主流候选路线各有清晰物理切入点与检验瓶颈：弦论用延展弦抹平紫外发散并自然预言引力子却受困于高维紧致化景观；AdS/CFT 借边界共形场论攻克黑洞信息 Page 曲线却仍待向正宇宙学常数 dS 真实宇宙推广；圈量子引力（LQG）背景无关地导出离散面积谱但低能经典广义相对论极限尚未完全闭环。',
    theoremSkeleton: [
      {
        name: '克尔时空能层参考系拖拽与彭罗斯能量提取',
        statement: '在克尔黑洞外视界 $r_+$ 与静界 $r_{\\text{ergo}}$ 之间的能层内，渐近时间平移基灵矢量 $\\partial_t$ 变为类空，容许相对无穷远能量 $E = -p_\\mu (\\partial_t)^\\mu < 0$ 的轨道存在，从而通过提取角动量降低黑洞转动能。',
        proofIdea: '由克尔度规非对角交叉项 $g_{t\\phi} = -2M_g a r \\sin^2\\theta / \\Sigma$ 导出 $g_{tt} > 0$ 的能层区域，再结合视界面积不减定理 $dA \\ge 0$ 限定最大可提取能量为不可约质量之外的 $1 - 1/\\sqrt{2} \\approx 29.3\\%$。'
      },
      {
        name: '黑洞热力学四定律、全息面积熵与 Ryu-Takayanagi 纠缠公式',
        statement: '表面引力 $\\kappa$ 沿视界恒定（第零定律）、$dM = \\frac{\\kappa}{8\\pi G}dA + \\Omega_H dJ$（第一定律）、经典 $\\delta A \\ge 0$（第二定律），对应面积熵 $S_{\\text{BH}} = k_B A/(4\\ell_P^2)$；在全息对偶框架中，这一面积律进一步推广为 Ryu-Takayanagi 公式 $S_A = \\operatorname{Area}(\\gamma_A)/(4G_N)$，将边界量子子区域 $A$ 的纠缠熵直接等价为体时空极小曲面 $\\gamma_A$ 的几何面积。',
        proofIdea: '霍金利用弯曲时空量子场论博戈留波夫变换得出精确热谱；黑洞熵按二维面积而非三维体积增长打破局域场论广延性，而在黑洞蒸发后期，计入视界内部量子极值面（引力岛）后成功导出先升后降的幺正 Page 曲线。'
      },
      {
        name: '引力耦合负量纲 [G_N]=M⁻² 不可重整化危机与引力有效场论（EFT）',
        statement: '在四维自然单位制下 $[G_N]=M^{-2}$，爱因斯坦-希尔伯特作用量在微扰圈展开中按 $(E/M_P)^2$ 逐阶推进，每高一圈均产生无法被原始作用量吸收的新高维曲率抵消项（如二圈 Goroff-Sagnotti $R^3$ 发散），故在普朗克能标 $M_P = \\sqrt{\\hbar c/G_N}$ 不可重整化；然而在 $E\\ll M_P$ 低能区，它依然是严格自洽、可计算确定性量子修正的引力有效场论（EFT）。',
        proofIdea: '将度规展开为 $g_{\\mu\\nu}=\\eta_{\\mu\\nu}+\\kappa h_{\\mu\\nu}$（$\\kappa=\\sqrt{32\\pi G_N}\\sim M_P^{-1}$），类比费米 $d=6$ 四费米子理论，$[\\kappa]=-1$ 导致圈图紫外发散次数随圈数 $L$ 不断攀升；但低能非解析红外对数项独立于高维抵消项，使引力 EFT 能在 $E\\ll M_P$ 精确算出牛顿势一圈量子修正 $\\delta V/V \\propto G\\hbar/(r^2 c^3)$。'
      },
      {
        name: '量子引力 UV 完备三大候选路线的客观边界对比',
        statement: '在 $E\\sim M_P$ 处超越引力 EFT 的三大主流路线各有明确切入点与检验瓶颈：（1）弦论以特征长度 $\\ell_s$ 的一维延展弦抹平点粒子紫外发散，闭弦无质量自旋-2 振动模自然预言引力子，但高维紧致化庞大景观（Landscape）导致低能预言唯一性难题且 $\\ell_s$ 远超现有对撞机能标；（2）AdS/CFT 全息对偶将 $(d+1)$ 维体时空量子引力映射到 $d$ 维无引力边界共形场论的纠缠结构，已助力解析黑洞信息 Page 曲线，但严格对偶依赖负宇宙学常数 AdS，而真实宇宙是正 $\\Lambda$ 的德西特（dS）时空；（3）圈量子引力（LQG）坚守背景无关微分同胚对称性，以自旋网络导出离散面积与体积本征谱，但从离散量子几何严格还原低能光滑经典广义相对论及耦合全部标准模型物质场尚未完全闭环。',
        proofIdea: '三者的共同检验试金石正是能否同时复现贝肯斯坦-霍金面积熵 $S_{\\text{BH}}=A/(4\\ell_P^2)$、化解黑洞奇点与信息幺正性，并在 $E\\ll M_P$ 严格还原带一圈量子修正的爱因斯坦引力 EFT——而非依赖不可证伪的概念堆砌。'
      }
    ],
    prerequisites: ['rel-gr', 'thm-boltzmann', 'prt-qft'],
    nextTopics: [],
    historyIds: ['his-einstein-gr', 'his-qcd-hawking'],
    milestoneIds: ['his-einstein-gr', 'his-qcd-hawking'],
    caseIds: ['case-eht-kerr'],
    labId: 'kerr_hawking',
    mapPos: { x: 1175, y: 288 },
    researchPrompt: '请从引力耦合负质量量纲 $[G_N]=M^{-2}$ 出发，解释为何广义相对论在 $E\\ll M_P$ 是严格有效的量子 EFT、在 $E\\sim M_P$ 却不可重整化；再结合贝肯斯坦-霍金面积熵 $S_{\\text{BH}}=A/(4\\ell_P^2)$ 与 Ryu-Takayanagi 公式，客观比较弦论、AdS/CFT 与圈量子引力（LQG）三条 UV 完备候选路线的物理切入点与核心检验瓶颈。'
  },
  // ==================== 5. QUANTUM MECHANICS (4) ====================
  {
    id: 'qm-wave',
    pillarId: 'quantum',
    level: 2,
    code: 'QM-01',
    title: '波粒二象性、薛定谔方程与一维势垒隧穿',
    subtitle: 'Wave-Particle Duality, Schrödinger Equation & Quantum Tunneling',
    tagline: '微观粒子不是经典弹珠而是概率幅波，遇到高于自身能量的势垒仍以指数尾波穿透而过',
    formulaLatex: 'i\\hbar\\frac{\\partial \\psi}{\\partial t} = \\left(-\\frac{\\hbar^2}{2m}\\nabla^2 + V(\\vec{r})\\right)\\psi, \\qquad \\lambda = \\frac{h}{p}',
    keyEquations: [
      { label: '玻恩概率诠释与概率流守恒', latex: '\\rho = |\\psi|^2, \\qquad \\frac{\\partial \\rho}{\\partial t} + \\nabla\\cdot\\vec{j} = 0, \\qquad \\vec{j} = \\frac{\\hbar}{m}\\operatorname{Im}(\\psi^*\\nabla\\psi)' },
      { label: '矩形势垒量子隧穿透射率（$E < V_0$）', latex: 'T = \\left[1 + \\frac{V_0^2\\sinh^2(\\kappa a)}{4E(V_0 - E)}\\right]^{-1}, \\qquad \\kappa = \\frac{\\sqrt{2m(V_0 - E)}}{\\hbar}' },
      { label: '一维无限深势阱能量量子化', latex: 'E_n = \\frac{n^2\\pi^2\\hbar^2}{2mL^2} \\quad (n = 1, 2, 3, \\dots)' }
    ],
    intuition: '在双缝实验里，哪怕你把电子一粒一粒地射向挡板，屏幕背后最终还是会浮现明暗相间的干涉条纹——每一个电子都像一朵复数概率幅波同时探查两条路径，直到被探测器吸收瞬间才按 $|\\psi|^2$ 现身成一点。当这束物质波撞上一堵比它动能还高的能量势垒，经典小球只能百分百弹回，但薛定谔方程要求波函数与一阶导数必须连续，于是波幅在墙内不是戛然而止，而是以 $e^{-\\kappa x}$ 指数衰减着渗入禁区；只要墙够薄，残存的尾波便能在另一侧重新起振——这就是太阳核聚变、闪存芯片与扫描隧道显微镜得以运转的量子穿墙术。',
    theoremSkeleton: [
      {
        name: '定态薛定谔方程与边界条件导致的能量量子化',
        statement: '对不含时势场 $V(x)$，分离变量 $\\psi(x,t)=\\phi(x)e^{-iEt/\\hbar}$ 化为本征值问题 $\\hat{H}\\phi = E\\phi$；束缚态波函数在无穷远处衰减为零的平方可积要求，自然迫使能级离散化。',
        proofIdea: '类比两端固定的琴弦只能容纳整数倍半波长驻波，束缚态在经典转折点外呈指数衰减，仅离散的本征能量 $E_n$ 能使左右两支解平滑拼接。'
      },
      {
        name: '一维势垒隧穿与 WKB 半经典衰减因子',
        statement: '粒子穿透任意光滑势垒 $V(x)>E$ 的透射率在厚垒近似下满足 $T \\approx \\exp\\!\\left(-\\frac{2}{\\hbar}\\int_{x_1}^{x_2}\\sqrt{2m(V(x)-E)}\\,dx\\right)$。',
        proofIdea: '在矩形势垒两侧用平面波、势垒内用实指数 $e^{\\pm\\kappa x}$ 联立 $\\psi$ 与 $\\psi\'$ 连续条件求解透射系数；STM 针尖高度每改变 $0.1\\,\\text{nm}$ 隧道电流变化近一个数量级，由此实现单原子成像。'
      }
    ],
    prerequisites: ['mec-osc', 'em-optics', 'mec-lagrange'],
    nextTopics: ['qm-hilbert', 'qm-hydrogen', 'em-laser', 'thm-qstat', 'cnd-band', 'prt-nuclear', 'em-gauge'],
    historyIds: ['his-planck', 'his-schrodinger'],
    milestoneIds: ['his-planck', 'his-schrodinger'],
    caseIds: ['case-tunneling-stm'],
    labId: 'qm_tunneling',
    mapPos: { x: 165, y: 362 },
    researchPrompt: '请结合 WKB 量子隧穿公式，定量估算原子核 $\\alpha$ 衰变伽莫夫（Gamow）因子如何以极小的能量变化解释跨度达 20 个数量级的核半衰期差异，并对比其在太阳质子-质子聚变与闪存浮栅写入中的共性。'
  },
  {
    id: 'qm-hilbert',
    pillarId: 'quantum',
    level: 2,
    code: 'QM-02',
    title: '希尔伯特空间、厄米算符与海森堡不确定性',
    subtitle: 'Hilbert Space, Hermitian Operators & Heisenberg Uncertainty Principle',
    tagline: '态是无穷维复空间中的单位矢量，可观测量是厄米算符，不对易性锁死测量的物理极限',
    formulaLatex: '[\\hat{x}, \\hat{p}] = i\\hbar, \\qquad \\sigma_A \\sigma_B \\ge \\frac{1}{2}\\big|\\langle [\\hat{A}, \\hat{B}] \\rangle\\big|',
    keyEquations: [
      { label: '狄拉克右矢展开与完备性关系', latex: '|\\psi\\rangle = \\sum_n c_n |n\\rangle, \\qquad \\sum_n |n\\rangle\\langle n| = \\hat{I}, \\qquad P(a_n) = |\\langle n|\\psi\\rangle|^2' },
      { label: '幺正时间演化与海森堡运动方程', latex: '|\\psi(t)\\rangle = e^{-i\\hat{H}t/\\hbar}|\\psi(0)\\rangle, \\qquad \\frac{d\\hat{A}}{dt} = \\frac{1}{i\\hbar}[\\hat{A},\\hat{H}] + \\frac{\\partial \\hat{A}}{\\partial t}' },
      { label: '谐振子升降算符代数与零点能', latex: '\\hat{H} = \\hbar\\omega\\left(\\hat{a}^\\dagger \\hat{a} + \\frac{1}{2}\\right), \\qquad [\\hat{a}, \\hat{a}^\\dagger] = 1' }
    ],
    intuition: '薛定谔的波动方程与海森堡的矩阵力学当年吵得不可开交，狄拉克一把将两者升维统一为「希尔伯特空间几何」：量子态 $|\\psi\\rangle$ 就是高维复内积空间里一根长度为 1 的箭头，位置表象波函数和动量表象波函数不过是这根箭头投影在不同正交基上的坐标！测量仪器则对应厄米算符，其本征值必为实数、本征态彼此正交。最本质的颠覆来自算符顺序不能互换——先测位置再测动量与反过来截然不同，$[\\hat{x},\\hat{p}]=i\\hbar$ 绝不是仪器粗糙导致的误差，而是波函数作为傅里叶共轭对所固有的本体论极限。',
    theoremSkeleton: [
      {
        name: '厄米算符谱定理与实本征值正交性',
        statement: '满足 $\\hat{A}^\\dagger = \\hat{A}$ 的厄米算符具有全实数本征值，对应不同本征值的本征态严格正交，且构成希尔伯特空间的完备正交基。',
        proofIdea: '对 $\\langle n|\\hat{A}|m\\rangle = a_m\\langle n|m\\rangle = a_n^*\\langle n|m\\rangle$ 两式相减得 $(a_m - a_n^*)\\langle n|m\\rangle = 0$，取 $m=n$ 证本征值为实，取 $a_m\\ne a_n$ 证正交。'
      },
      {
        name: '罗伯逊-海森堡广义不确定性关系',
        statement: '对任意两个厄米算符 $\\hat{A}, \\hat{B}$ 及任意归一量子态，标准差之积满足 $\\sigma_A \\sigma_B \\ge \\frac{1}{2}|\\langle [\\hat{A},\\hat{B}]\\rangle|$；当取 $\\hat{x},\\hat{p}$ 时得 $\\sigma_x\\sigma_p \\ge \\hbar/2$。',
        proofIdea: '令 $|f\\rangle=(\\hat{A}-\\langle A\\rangle)|\\psi\\rangle$，$|g\\rangle=(\\hat{B}-\\langle B\\rangle)|\\psi\\rangle$，由柯西-施瓦茨不等式 $\\langle f|f\\rangle\\langle g|g\\rangle \\ge |\\langle f|g\\rangle|^2 \\ge (\\operatorname{Im}\\langle f|g\\rangle)^2$ 一步证毕。'
      },
      {
        name: '埃伦费斯特定理（经典力学极限恢复）',
        statement: '量子期望值随时间演化严格满足 $\\frac{d\\langle \\vec{r}\\rangle}{dt} = \\frac{\\langle\\vec{p}\\rangle}{m}$ 与 $\\frac{d\\langle\\vec{p}\\rangle}{dt} = -\\langle\\nabla V(\\vec{r})\\rangle$。',
        proofIdea: '利用海森堡方程计算 $[\\hat{x},\\hat{H}]$ 与 $[\\hat{p},\\hat{H}]$，当波包宽度远小于势场特征尺度时，$\\langle\\nabla V(\\vec{r})\\rangle \\approx \\nabla V(\\langle\\vec{r}\\rangle)$，自然回归牛顿第二定律。'
      }
    ],
    prerequisites: ['qm-wave'],
    nextTopics: ['qm-hydrogen', 'qm-spin', 'qm-entangle', 'prt-qft'],
    historyIds: ['his-schrodinger', 'his-dirac'],
    milestoneIds: ['his-schrodinger', 'his-dirac'],
    caseIds: ['case-qubit-rabi'],
    labId: 'heisenberg_packet',
    mapPos: { x: 400, y: 362 },
    researchPrompt: '请从谐振子升降算符 $\\hat{a}, \\hat{a}^\\dagger$ 出发，构造满足最小不确定度 $\\sigma_x\\sigma_p = \\hbar/2$ 的相干态（Coherent State）与压缩态（Squeezed State），并解释 LIGO 引力波探测器为何向暗端口注入压缩真空态以突破标准量子散粒噪声极限。'
  },
  {
    id: 'qm-spin',
    pillarId: 'quantum',
    level: 3,
    code: 'QM-03',
    title: '自旋角动量、布洛赫球与泡利不相容原理',
    subtitle: 'Quantum Spin, Bloch Sphere & Pauli Exclusion Principle',
    tagline: '电子天生携带着无法还原为经典自转的 SU(2) 内禀双态，它既撑起元素周期表，也化作量子比特舞台',
    formulaLatex: '|\\psi\\rangle = \\cos\\frac{\\theta}{2}|0\\rangle + e^{i\\phi}\\sin\\frac{\\theta}{2}|1\\rangle, \\qquad [\\hat{S}_i, \\hat{S}_j] = i\\hbar\\varepsilon_{ijk}\\hat{S}_k',
    keyEquations: [
      { label: '泡利矩阵与自旋 1/2 算符', latex: '\\hat{\\vec{S}} = \\frac{\\hbar}{2}\\vec{\\sigma}, \\qquad \\sigma_x=\\begin{pmatrix}0&1\\\\1&0\\end{pmatrix},\\; \\sigma_y=\\begin{pmatrix}0&-i\\\\i&0\\end{pmatrix},\\; \\sigma_z=\\begin{pmatrix}1&0\\\\0&-1\\end{pmatrix}' },
      { label: '共振驱动拉比振荡布居公式', latex: 'P_{|1\\rangle}(t) = \\frac{\\Omega^2}{\\Omega^2 + \\Delta^2}\\sin^2\\!\\left(\\frac{\\sqrt{\\Omega^2 + \\Delta^2}}{2}t\\right)' },
      { label: '开放自旋 T₁ 能量弛豫与 T₂ 退相干速率（Lindblad 根源）', latex: '\\frac{1}{T_2} = \\frac{1}{2T_1} + \\frac{1}{T_\\phi}, \\qquad L_1 = \\sqrt{\\frac{1}{T_1}}\\,\\sigma_-, \\qquad L_\\phi = \\sqrt{\\frac{1}{2T_\\phi}}\\,\\sigma_z' },
      { label: '全同费米子交换反对称与泡利不相容', latex: '|\\Psi(1,2)\\rangle = -|\\Psi(2,1)\\rangle \\implies |\\alpha,\\alpha\\rangle = 0' }
    ],
    intuition: '斯特恩-格拉赫实验把一束中性银原子射入非均匀磁场，按经典直觉屏幕该拉出一条连续色带，结果却硬生生劈成上下两个分立亮斑！原来电子拥有一种纯粹量子力学的内禀角动量「自旋」，它不对应任何空间旋转，旋转一整圈 $360^\\circ$ 波函数反而变号 $-|\\psi\\rangle$，必须转足 $720^\\circ$ 才复原。把任意二能级自旋叠加态映射到三维单位球面，就是量子计算最直观的仪表盘——布洛赫球：微波脉冲就像精准的磁场扳手，绕球轴旋转出拉比振荡与任意单比特量子门；在真实开放硬件中，环境通过 Lindblad 能量弛豫（$T_1$，由跃迁算符 $\\sigma_-$ 驱动激发态跌回基态）与纯退相位（$T_\\phi$，由 $\\sigma_z$ 频率涨落随机化相位）不断把布洛赫矢量向球心收缩，锁死横向退相干铁律 $1/T_2 = 1/(2T_1) + 1/T_\\phi$；而半整数自旋所强制的反对称统计，则撑起全部化学元素周期律与白矮星简并压。',
    theoremSkeleton: [
      {
        name: 'SU(2) 双覆盖 SO(3) 与旋量 4π 周期性',
        statement: '自旋 $1/2$ 态在绕 $\\hat{n}$ 轴旋转 $\\alpha$ 角时按幺正算符 $U(\\hat{n},\\alpha) = \\exp(-i\\frac{\\alpha}{2}\\hat{n}\\cdot\\vec{\\sigma})$ 变换，故 $\\alpha = 2\\pi$ 给出整体相因子 $-1$（已由中子干涉实验直接观测）。',
        proofIdea: '利用 $(\\hat{n}\\cdot\\vec{\\sigma})^2 = I$ 展开指数级数得 $\\cos(\\alpha/2)I - i\\sin(\\alpha/2)(\\hat{n}\\cdot\\vec{\\sigma})$，代入 $\\alpha=2\\pi$ 得 $-I$。'
      },
      {
        name: '旋波近似（RWA）与拉比振荡精确解',
        statement: '二能级系统在近共振交变场 $\\omega$ 驱动下，切换到旋转坐标系后化为有效静磁场 $\\vec{\\Omega}_{\\text{eff}} = (\\Omega, 0, \\Delta)$，布洛赫矢量绕其匀速进动并在失谐 $\\Delta=0$ 时实现 $100\\%$ 周期翻转。',
        proofIdea: '变换至旋转框架消除快振荡反向波项 $e^{\\pm 2i\\omega t}$，对常系数 $2\\times 2$ 矩阵求指数即得拉比公式；脉冲面积 $\\Omega t = \\pi/2, \\pi$ 分别实现 Hadamard/叠加门与 NOT/翻转门。'
      },
      {
        name: '开放布洛赫演化：T₁ 能量弛豫与 T₂ 纯退相干的 Lindblad 物理根源',
        statement: '在开放量子比特中，振幅阻尼通道 $L_1=\\sqrt{1/T_1}\\,\\sigma_-$ 导致布洛赫纵向分量以速率 $1/T_1$ 弛豫至基态、同时令横向相干元以 $1/(2T_1)$ 衰减；纯退相位通道 $L_\\phi=\\sqrt{1/(2T_\\phi)}\\,\\sigma_z$ 不改变能级布居却以速率 $1/T_\\phi$ 抹平相位，两者叠加严格满足 $1/T_2 = 1/(2T_1) + 1/T_\\phi$（故恒有 $T_2 \\le 2T_1$）。',
        proofIdea: '将 $L_1, L_\\phi$ 代入单比特 Lindblad 主方程并投影到泡利基 $\\vec{r}=\\operatorname{Tr}(\\rho\\vec{\\sigma})$，直接解出 $\\dot{r}_z = -(r_z - 1)/T_1$ 与 $\\dot{r}_{x,y} = -r_{x,y}/T_2$，布洛赫矢量模长 $|\\vec{r}|<1$ 直观表征纯态向混合态的退相干进程。'
      },
      {
        name: '自旋-统计定理与泡利不相容原理',
        statement: '洛伦兹不变因果量子场论严格要求整数自旋粒子服从玻色-爱因斯坦对称统计，半整数自旋粒子服从费米-狄拉克反对称统计，故两个全同费米子绝不能占据同一量子态。',
        proofIdea: '通过斯莱特行列式构造多费米子波函数，任意两行相同则行列式恒为零，这直接解释了化学元素周期律与金属费米海结构。'
      }
    ],
    prerequisites: ['qm-hilbert', 'em-fields'],
    nextTopics: ['qm-entangle', 'thm-phase', 'cnd-super', 'cnd-topo', 'cnd-mott-spin', 'prt-sym'],
    historyIds: ['his-dirac', 'his-schrodinger'],
    milestoneIds: ['his-dirac', 'his-schrodinger'],
    caseIds: ['case-qubit-rabi', 'case-spintronics-gmr'],
    labId: 'bloch_rabi',
    mapPos: { x: 875, y: 362 },
    researchPrompt: '请结合布洛赫方程中的纵向弛豫时间 $T_1$ 与横向退相位时间 $T_2$（及其 Lindblad 根源 $1/T_2 = 1/(2T_1) + 1/T_\\phi$），阐明哈恩自旋回波（Spin Echo）脉冲序列如何在核磁共振成像（MRI）和超导量子比特中消除静态非均匀展宽、延长相干寿命。'
  },
  {
    id: 'qm-entangle',
    pillarId: 'quantum',
    level: 4,
    code: 'QM-04',
    title: '量子纠缠、贝尔不等式破缺与量子退相干',
    subtitle: 'Quantum Entanglement, Bell Inequality Violation & Decoherence',
    tagline: '从贝尔非局域纠缠到 Lindblad 退相干指针态，再经三比特稳定子与表面码闭环通往容错量子计算',
    formulaLatex: '|\\Psi^-\\rangle = \\frac{|01\\rangle - |10\\rangle}{\\sqrt{2}}, \\qquad S_{\\text{CHSH}} \\le 2 < 2\\sqrt{2}, \\qquad \\dot{\\rho} = -\\frac{i}{\\hbar}[H,\\rho] + \\sum_k \\gamma_k\\!\\left(L_k\\rho L_k^\\dagger - \\frac{1}{2}\\{L_k^\\dagger L_k,\\rho\\}\\right)',
    keyEquations: [
      { label: '系统-环境偏迹与冯·诺依曼纠缠熵', latex: '\\rho_S = \\operatorname{Tr}_E(|\\Psi_{SE}\\rangle\\langle\\Psi_{SE}|), \\qquad S_E = -\\operatorname{Tr}(\\rho_S \\ln \\rho_S)' },
      { label: '单态光子偏振关联与齐雷尔森上限', latex: 'E(\\theta_a, \\theta_b) = -\\cos\\!\\big(2(\\theta_a - \\theta_b)\\big), \\qquad S_{\\max}^{\\text{QM}} = 2\\sqrt{2} \\approx 2.828' },
      { label: '开放量子系统 Lindblad 主方程与非对角相干熄灭', latex: '\\dot{\\rho} = -\\frac{i}{\\hbar}[H,\\rho] + \\sum_k \\gamma_k\\!\\left(L_k\\rho L_k^\\dagger - \\frac{1}{2}\\{L_k^\\dagger L_k,\\rho\\}\\right), \\qquad |\\rho_{01}(t)| = |\\rho_{01}(0)|\\,e^{-t/\\tau_D}' },
      { label: '三比特位翻转纠错码（稳定子与逻辑错误率压制）', latex: '|\\psi_L\\rangle = \\alpha|000\\rangle + \\beta|111\\rangle, \\qquad S_1 = Z_1 Z_2,\\; S_2 = Z_2 Z_3, \\qquad p_L = 3p^2 - 2p^3 < p \\; (p < 1/2)' },
      { label: '无克隆定理（量子密码绝对安全基石）', latex: '\\nexists\\, U:\\; U|\\psi\\rangle|0\\rangle = |\\psi\\rangle|\\psi\\rangle \\quad (\\forall\\,|\\psi\\rangle)' }
    ],
    intuition: '1964 年约翰·贝尔把爱因斯坦的 EPR 哲学争论变成了一道实验不等式：一切局域隐变量理论都受限于 $|S_{\\text{CHSH}}|\\le 2$，而量子纠缠态直冲 $2\\sqrt{2}\\approx 2.828$，却又借偏迹无信号定理严守相对论因果律。可一旦把脆弱的量子叠加态放进真实环境，它立刻与海量环境光子、声子发生不可控纠缠 $|\\Psi_{SE}\\rangle = \\alpha|0\\rangle|E_0\\rangle + \\beta|1\\rangle|E_1\\rangle$：对环境取偏迹 $\\rho_S = \\operatorname{Tr}_E(|\\Psi_{SE}\\rangle\\langle\\Psi_{SE}|)$ 后，密度矩阵非对角相干元乘上几乎为零的环境交叠 $\\langle E_1|E_0\\rangle \\sim e^{-t/\\tau_D}$ 而指数熄灭！在开放系统的 Lindblad 主方程下，环境持续“监视”并筛选出免遭纠缠摧毁的经典「指针态（Pointer States）」，自然解释了宏观经典世界的涌现。更精彩的反转是「以纠缠制退相干」的量子纠错闭环：虽受无克隆定理禁止复制未知态，却能把单比特编码为纠缠态 $\\alpha|000\\rangle+\\beta|111\\rangle$，只测奇偶稳定子 $Z_1 Z_2, Z_2 Z_3$ 提取错误位置而不破坏叠加系数，将错误率从 $p$ 压低至 $p_L=3p^2-2p^3$（当 $p<1/2$），并经表面码阈值定理打开大规模容错量子计算大门。',
    theoremSkeleton: [
      {
        name: 'CHSH 贝尔不等式与量子力学违背证明',
        statement: '任何满足局域性与测量独立性的隐变量模型均服从 $|S_{\\text{CHSH}}| \\le 2$；而量子最大纠缠贝尔态在最优测量角 $(0^\\circ, 45^\\circ; 22.5^\\circ, 67.5^\\circ)$ 下严格达到 $S = 2\\sqrt{2}$。',
        proofIdea: '对任意取值 $\\pm 1$ 的实数 $A,A\',B,B\'$，恒有 $A(B-B\')+A\'(B+B\') = \\pm 2$，对隐变量概率分布求平均立刻得 $|S|\\le 2$；量子计算取期望值则因非对易算符给出 $3\\cos(\\pi/4) - \\cos(3\\pi/4) = 2\\sqrt{2}$。'
      },
      {
        name: '不可通信定理与系统-环境偏迹退相干机制',
        statement: 'Alice 对子系统 $A$ 做任意局域操作均不改变 Bob 的约化密度矩阵 $\\rho_B = \\operatorname{Tr}_A\\rho_{AB}$，严禁超光速传信；同样，系统与环境纠缠演化至 $|\\Psi_{SE}\\rangle = \\alpha|0\\rangle|E_0\\rangle + \\beta|1\\rangle|E_1\\rangle$ 后，对环境求偏迹 $\\rho_S = \\operatorname{Tr}_E(|\\Psi_{SE}\\rangle\\langle\\Psi_{SE}|)$ 令非对角相干元按 $\\rho_{01}(t)=\\alpha\\beta^*\\langle E_1(t)|E_0(t)\\rangle \\propto e^{-t/\\tau_D}$ 指数熄灭。',
        proofIdea: '利用偏迹循环不变性证明局域幺正对远端无信号；环境自由度数目庞大时不同分支迅速正交化 $\\langle E_1|E_0\\rangle\\to 0$，相干信息并未消失而是不可逆地泄漏进了全局系统-环境多体纠缠中。'
      },
      {
        name: 'Lindblad 主方程与环境超选择经典指针态（Pointer States）',
        statement: '在弱耦合马尔可夫近似下，保持密度矩阵迹守恒、厄米性与完全正定（CPTP）的最一般开放量子演化方程唯一为 Lindblad 主方程 $\\dot{\\rho} = -\\frac{i}{\\hbar}[H,\\rho] + \\sum_k \\gamma_k(L_k\\rho L_k^\\dagger - \\frac{1}{2}\\{L_k^\\dagger L_k,\\rho\\})$；与跃迁算符 $L_k$ 对易的本征态免受退相干侵蚀，成为环境自然筛选出的稳定经典「指针态」。',
        proofIdea: '从系统-环境总幺正演化对环境求偏迹并做玻恩-马尔可夫近似导出 Lindblad 形式；以纯退相位 $L=\\sqrt{\\gamma_\\phi}\\,\\sigma_z$ 为例，对角布居 $\\rho_{00},\\rho_{11}$ 不变，非对角元按 $\\dot{\\rho}_{01}=-2\\gamma_\\phi\\rho_{01}$ 指数归零，由此无需神秘坍缩假设即定量解释宏观仪表的经典指针态涌现。'
      },
      {
        name: '量子纠错最小闭环：三比特位翻转稳定子码与表面码容错阈值定理',
        statement: '利用纠缠编码 $|\\psi_L\\rangle = \\alpha|000\\rangle + \\beta|111\\rangle$ 绕开无克隆定理，通过联合测量奇偶稳定子 $Z_1 Z_2$ 与 $Z_2 Z_3$ 提取错误综合征而不获知 $(\\alpha,\\beta)$、不破坏量子叠加；纠错后单逻辑比特错误率降至 $p_L = 3p^2 - 2p^3$，只要 $p < 1/2$ 即严格优于裸比特，推广至二维拓扑表面码后在物理错误率低于阈值 $p_{\\text{th}} \\sim 1\\%$ 时可随码距 $d$ 指数压制逻辑错误。',
        proofIdea: '三比特独立翻转 $k\\ge 2$ 次才会导致多数表决误判，故 $p_L = 3p^2(1-p)+p^3 = 3p^2-2p^3$；例如 $p=0.01$ 时 $p_L\\approx 3\\times 10^{-4}$ 压低逾 33 倍；表面码同步用 $X$ 与 $Z$ 格点稳定子纠正位翻转与相位翻转，实现容错阈值定理 $p_L \\propto (p/p_{\\text{th}})^{(d+1)/2}$。'
      }
    ],
    prerequisites: ['qm-spin', 'qm-hilbert'],
    nextTopics: [],
    historyIds: ['his-bell-ligo', 'his-schrodinger'],
    milestoneIds: ['his-bell-ligo', 'his-schrodinger'],
    caseIds: ['case-qkd-bell'],
    labId: 'bell_chsh',
    mapPos: { x: 1115, y: 362 },
    researchPrompt: '请串联开放量子系统 Lindblad 主方程（指针态涌现与 $\\tau_D$ 退相干）、E91 纠缠密钥分发的 CHSH 窃听检测，以及三比特稳定子码 $p_L=3p^2-2p^3$ 向二维拓扑表面码容错阈值定理的完整跨越。'
  },
  {
    id: 'qm-hydrogen',
    pillarId: 'quantum',
    level: 3,
    code: 'QM-05',
    title: '中心力场、氢原子量子轨道与塞曼精细光谱',
    subtitle: 'Central Potential, Hydrogen Orbitals & Zeeman Fine Structure',
    tagline: '球对称库仑势中的三维驻波裂变为 $(n,l,m)$ 电子云花瓣，精细劈裂与兰姆位移直通量子电动力学',
    formulaLatex: '\\psi_{nlm}(r,\\theta,\\phi) = R_{nl}(r)Y_l^m(\\theta,\\phi), \\qquad E_n = -\\frac{13.6\\,\\text{eV}}{n^2}',
    keyEquations: [
      { label: '角动量量子化与巴尔末里德伯光谱', latex: '\\hat{L}^2 Y_l^m = \\hbar^2 l(l+1)Y_l^m, \\qquad \\frac{1}{\\lambda} = R_\\infty\\left(\\frac{1}{n_1^2} - \\frac{1}{n_2^2}\\right)' },
      { label: '自旋-轨道耦合与精细结构能级修正', latex: '\\hat{H}_{\\text{SO}} = \\frac{1}{2m_e^2 c^2}\\frac{1}{r}\\frac{dV}{dr}\\,\\vec{L}\\cdot\\vec{S}, \\qquad \\Delta E_{\\text{fs}} \\sim \\alpha^2 |E_n|' },
      { label: '弱磁场反常塞曼劈裂与朗德 $g$ 因子', latex: '\\Delta E_Z = g_J \\mu_B B m_j, \\qquad g_J = 1 + \\frac{j(j+1) + s(s+1) - l(l+1)}{2j(j+1)}' }
    ],
    intuition: '氢原子是量子力学的“罗塞塔石碑”——仅仅一个质子和一个电子，却把三维空间对称性、化学键几何形状与精密光谱学的全部奥秘都刻在里面！在球对称 $-e^2/(4\\pi\\varepsilon_0 r)$ 势场中分离变量，角度部分自然涌现出球谐函数 $Y_l^m$ 的美妙花瓣形状（$s$ 球对称、$p$ 哑铃、$d$ 四叶草），径向部分则借拉盖尔多项式在无穷远处收敛的条件硬生生锁定 $E_n = -13.6/n^2\\,\\text{eV}$！更令人惊叹的是，由于库仑势暗藏额外的 $SO(4)$ 龙格-楞次对称性，不同角动量 $l$ 竟然奇迹般简并；而当你把光谱仪分辨率再推高一万倍，相对论动能修正、自旋-轨道耦合、塞曼磁劈裂乃至真空涨落引起的 $2S_{1/2}-2P_{1/2}$ 兰姆位移层层浮现，直接点燃了现代量子电动力学与光学原子钟的诞生。',
    theoremSkeleton: [
      {
        name: '中心力场分离变量与库仑 $SO(4)$ 偶然简并',
        statement: '任意球对称势 $V(r)$ 均保持轨道角动量 $[\\hat{H},\\hat{L}^2]=[\\hat{H},\\hat{L}_z]=0$，使波函数分解为 $R_{nl}(r)Y_l^m(\\theta,\\phi)$；针对 $1/r$ 库仑势，能量仅依赖主量子数 $n = n_r + l + 1$，不含自旋简并度为 $n^2$。',
        proofIdea: '将径向方程化为有效势 $V_{\\text{eff}}(r) = -\\frac{e^2}{4\\pi\\varepsilon_0 r} + \\frac{\\hbar^2 l(l+1)}{2\\mu r^2}$，要求波函数在 $r\\to\\infty$ 不发散迫使幂级数在 $n_r$ 阶截断，而量子龙格-楞次矢量守恒解释了不同 $l$ 的能级简并。'
      },
      {
        name: '精细结构、电偶极选择定则与兰姆位移',
        statement: '计入相对论动能、自旋-轨道耦合与达尔文项后，氢原子能级仅依赖 $(n, j)$ 且劈裂量级为 $\\alpha^2 E_n$；电偶极光学跃迁严格遵循 $\\Delta l = \\pm 1, \\Delta m = 0, \\pm 1$，而 QED 真空电磁涨落打破狄拉克理论的 $2S_{1/2}/2P_{1/2}$ 简并产生 $1057\\,\\text{MHz}$ 兰姆位移。',
        proofIdea: '对 $s$ 态电子在核附近概率密度 $|\\psi(0)|^2 \\ne 0$ 处受真空零点电场抖动影响最大，$2S_{1/2}$ 能级略高于 $2P_{1/2}$，1947 年兰姆微米波共振测量直接催生了施温格-费曼-朝永重整化 QED。'
      }
    ],
    prerequisites: ['qm-wave', 'qm-hilbert'],
    nextTopics: [],
    historyIds: ['his-schrodinger', 'his-dirac'],
    milestoneIds: ['his-schrodinger', 'his-dirac'],
    caseIds: ['case-fiber-laser'],
    labId: 'hydrogen_orbitals',
    mapPos: { x: 640, y: 362 },
    researchPrompt: '请从氢原子 $21\\,\\text{cm}$ 超精细结构跃迁（质子核自旋与电子自旋磁偶极相互作用）出发，解释射电天文学家为何能凭这条波长穿越星际尘埃精准测绘银河系旋臂结构与星系旋转曲线中的暗物质晕。'
  },

  // ==================== 6. CONDENSED MATTER (4) ====================
  {
    id: 'cnd-band',
    pillarId: 'condensed',
    level: 2,
    code: 'CND-01',
    title: '布洛赫定理、电子能带结构与半导体 PN 结',
    subtitle: 'Bloch Theorem, Electronic Band Structure & Semiconductor PN Junction',
    tagline: '周期晶格的布拉格散射把连续电子能谱劈开禁带，掺杂与偏压调控由此造就整个信息时代',
    formulaLatex: '\\psi_{n\\vec{k}}(\\vec{r}) = e^{i\\vec{k}\\cdot\\vec{r}} u_{n\\vec{k}}(\\vec{r}), \\qquad I = I_s\\left(e^{\\frac{qV}{k_B T}} - 1\\right)',
    keyEquations: [
      { label: '布里渊区有效质量与半经典动力学', latex: '\\frac{1}{m^*} = \\frac{1}{\\hbar^2}\\frac{\\partial^2 E(\\vec{k})}{\\partial k^2}, \\qquad \\hbar\\frac{d\\vec{k}}{dt} = -e(\\vec{E} + \\vec{v}\\times\\vec{B})' },
      { label: '本征载流子质量作用定律', latex: 'n \\cdot p = n_i^2 = N_c N_v \\exp\\!\\left(-\\frac{E_g}{k_B T}\\right)' },
      { label: 'PN 结内建电势与耗尽层宽度', latex: 'V_{bi} = \\frac{k_B T}{q}\\ln\\!\\left(\\frac{N_A N_D}{n_i^2}\\right), \\qquad W = \\sqrt{\\frac{2\\varepsilon_s}{q}\\left(\\frac{1}{N_A}+\\frac{1}{N_D}\\right)(V_{bi}-V)}' }
    ],
    intuition: '一块晶体里挤着 $10^{23}$ 个离子实，为什么金属里的电子却能像在真空中一样畅通无阻地奔跑数万个原子间距？布洛赫定理道破天机：完美的周期势场并不会把电子撞散，而是像调音叉一样把电子波函数塑造成周期调制的平面波！唯有当电子波长恰好撞上布里渊区边界满足布拉格反射条件，前进波与反射波叠成驻波，才在能量谱上撕开一道电子禁入的「带隙」$E_g$。费米能级落在带内就是导体，落在宽带隙里就是绝缘体，而硅这样带隙恰好 $1.12\\,\\text{eV}$ 的半导体，只需 ppm 级掺杂拼成 PN 结，就能用几百毫伏电压实现电流亿倍级开关。',
    theoremSkeleton: [
      {
        name: '布洛赫定理与克罗尼格-彭尼带隙成因',
        statement: '满足离散平移对称性 $V(\\vec{r}+\\vec{R})=V(\\vec{r})$ 的哈密顿量，其本征态必可写成平面波乘以晶格周期函数 $\\psi_{\\vec{k}}(\\vec{r}) = e^{i\\vec{k}\\cdot\\vec{r}}u_{\\vec{k}}(\\vec{r})$；在倒格矢中垂面 $k=\\pm G/2$ 处简并微扰打开带隙 $\\Delta E = 2|V_G|$。',
        proofIdea: '晶格平移算符 $\\hat{T}_{\\vec{R}}$ 与 $\\hat{H}$ 对易且幺正，其共同本征值必为模长 1 的相位因子 $e^{i\\vec{k}\\cdot\\vec{R}}$；在布里渊区边界作 $2\\times 2$ 简并微扰对角化即得禁带宽度。'
      },
      {
        name: 'PN 结单向导电与肖克利二极管方程',
        statement: 'P 型与 N 型半导体接触后，多子扩散留下带电固定离子形成耗尽层与内建电场；正偏压降低势垒使少子注入电流按 $e^{qV/k_BT}$ 指数飙升，反偏压展宽耗尽层将电流锁死在微弱反向饱和值 $-I_s$。',
        proofIdea: '在耗尽区求解一维泊松方程得二次弯曲电势，在边界应用玻尔兹曼准平衡关系 $p_n(x_n)=p_{n0}e^{qV/k_BT}$ 并求解中性区稳态扩散方程。'
      }
    ],
    prerequisites: ['qm-wave', 'thm-boltzmann'],
    nextTopics: ['cnd-phonon', 'cnd-super', 'cnd-topo', 'cnd-mott-spin'],
    historyIds: ['his-transistor', 'his-schrodinger'],
    milestoneIds: ['his-transistor', 'his-schrodinger'],
    caseIds: ['case-transistor-band', 'case-spintronics-gmr'],
    labId: 'band_pn',
    mapPos: { x: 245, y: 436 },
    researchPrompt: '请从 MOSFET 沟道反型层电势与短沟道效应出发，分析硅基晶体管微缩至 2 nm 节点时栅氧直接量子隧穿漏电的物理极限，并探讨二维过渡金属硫族化合物（如 MoS₂）沟道与环绕栅极（GAA）架构的能带优势。'
  },
  {
    id: 'cnd-phonon',
    pillarId: 'condensed',
    level: 3,
    code: 'CND-02',
    title: '晶格动力学、声子色散与准粒子涌现',
    subtitle: 'Lattice Dynamics, Phonon Dispersion & Emergent Quasiparticles',
    tagline: '晶体中亿万原子的集体颤动经量子化化身为“声子”，揭示多体物理中最强大的准粒子世界观',
    formulaLatex: '\\omega_{\\pm}^2(k) = K\\left(\\frac{1}{M_1}+\\frac{1}{M_2}\\right) \\pm K\\sqrt{\\left(\\frac{1}{M_1}+\\frac{1}{M_2}\\right)^2 - \\frac{4\\sin^2(ka/2)}{M_1 M_2}}',
    keyEquations: [
      { label: '声子能量量子化与玻色-爱因斯坦占据数', latex: 'E_{\\vec{k},s} = \\hbar\\omega_{\\vec{k},s}\\left(n_{\\vec{k},s} + \\frac{1}{2}\\right), \\qquad \\langle n_{\\vec{k},s} \\rangle = \\frac{1}{e^{\\hbar\\omega_{\\vec{k},s}/(k_B T)} - 1}' },
      { label: '德拜低温比热 $T^3$ 律', latex: 'C_V(T) = \\frac{12\\pi^4}{5} N k_B \\left(\\frac{T}{\\Theta_D}\\right)^3 \\quad (T \\ll \\Theta_D)' },
      { label: '晶体准动量守恒与倒格矢散射（Umklapp）', latex: '\\vec{k}_1 + \\vec{k}_2 = \\vec{k}_3 + \\vec{G}' }
    ],
    intuition: '经典能均分定理断言任何固体摩尔比热都该恒等于 $3R$（杜隆-珀蒂定律），可低温实验却发现金刚石等晶体的比热会骤降至零。德拜把固体想象成一只装满弹性声波的共鸣箱，再用量子力学把每一种集体晶格振动模式包装成一份份能量为 $\\hbar\\omega$ 的准粒子——声子！它虽不是真正的基本粒子，却有准动量、会碰撞、能导热，甚至能在低温下充当“红娘”牵引两个带负电的电子克服库仑排斥配成超导库珀对。从声子、磁振子到激子，凝聚态物理的魔力就在于：复杂多体系统的低能激发总能重生为弱相互作用的新“粒子”。',
    theoremSkeleton: [
      {
        name: '双原子链声学支与光学支色散分离',
        statement: '原胞含两种不同质量原子的晶格振动劈裂为两支：长波下相邻原子同向运动、$\\omega(k)\\to c_s k$ 的声学支，以及相邻原子反向相对振动、在 $k=0$ 具非零高频截断的光学支（可直接与红外光耦合）。',
        proofIdea: '对双原子最近邻简谐链写下耦合牛顿方程，代入布洛赫行波解求 $2\\times 2$ 动力学矩阵特征值，立得两支色散及声学-光学禁带。'
      },
      {
        name: '德拜模型与低温 $T^3$ 比热定律',
        statement: '采用线性声速色散 $\\omega = v_s k$ 并按总模式数 $3N$ 设定德拜截止频率 $\\omega_D$，高温恢复 $3Nk_B$，低温因高频声子被指数冻结而严格呈现 $C_V \\propto T^3$。',
        proofIdea: '将态密度 $g(\\omega) \\propto \\omega^2$ 代入玻色能量积分，作无量纲换元 $x = \\hbar\\omega/(k_BT)$ 后在 $T\\ll\\Theta_D$ 时积分上限推向 $\\infty$，积分值为常数 $\\pi^4/15$。'
      }
    ],
    prerequisites: ['mec-osc', 'cnd-band', 'thm-boltzmann'],
    nextTopics: ['cnd-super'],
    historyIds: ['his-planck', 'his-bcs'],
    milestoneIds: ['his-planck', 'his-bcs'],
    caseIds: ['case-mri-squid'],
    labId: 'phonon_dispersion',
    mapPos: { x: 480, y: 436 },
    researchPrompt: '请解释固体热导率为何在极低温下受限于边界散射、在高温下却因声子-声子倒逆过程（Umklapp scattering）随温度升高而下降，并讨论“声子玻璃-电子晶体（PGEC）”概念如何指导高性能热电材料设计。'
  },
  {
    id: 'cnd-super',
    pillarId: 'condensed',
    level: 3,
    code: 'CND-03',
    title: '库珀对、BCS 超导理论与约瑟夫森效应',
    subtitle: 'Cooper Pairs, BCS Superconductivity & Josephson-SQUID Interference',
    tagline: '电子借声子结成自旋单态库珀对并凝聚成单一宏观量子波，零电阻、抗磁与磁通量子化由此诞生',
    formulaLatex: '\\Delta(0) \\approx 1.764\\, k_B T_c, \\qquad I = I_c \\sin\\varphi, \\qquad \\frac{d\\varphi}{dt} = \\frac{2eV}{\\hbar}',
    keyEquations: [
      { label: 'BCS 临界温度弱耦合公式', latex: 'k_B T_c \\approx 1.13\\,\\hbar\\omega_D \\exp\\!\\left(-\\frac{1}{N(0)V}\\right)' },
      { label: '伦敦穿透深度与迈斯纳完全抗磁性', latex: '\\nabla^2 \\vec{B} = \\frac{1}{\\lambda_L^2}\\vec{B}, \\qquad \\lambda_L = \\sqrt{\\frac{m}{\\mu_0 n_s e^2}}' },
      { label: '超导环磁通量子化与 SQUID 临界流调制', latex: '\\Phi_0 = \\frac{h}{2e} \\approx 2.0678\\times 10^{-15}\\,\\text{Wb}, \\qquad I_c(\\Phi) = 2I_0\\left|\\cos\\!\\left(\\frac{\\pi\\Phi}{\\Phi_0}\\right)\\right|' }
    ],
    intuition: '普通金属里带负电的电子互相排斥，但在极低温晶格中，第一个电子飞过时会把沉重的正离子实轻轻往里吸聚，留下一条瞬时带正电的晶格极化尾迹（虚声子），紧随其后的第二个电子便会被这道延迟的正电洼地吸引过来！两个动量、自旋相反的电子结成玻色性的「库珀对」，集体坍缩进同一个宏观量子相位波 $\\Psi = \\sqrt{n_s}e^{i\\theta}$ 里：要散射掉哪怕一个电子都必须同时砸开保护能隙 $2\\Delta$，于是电阻彻底归零。把两块超导体隔着纳米级绝缘墙拼成约瑟夫森结，两边的宏观相位差就能在零电压下直接驱动超导隧道电流，组成 SQUID 环路后甚至能探测比地磁场弱十亿倍的大脑神经元微弱磁信号！',
    theoremSkeleton: [
      {
        name: '库珀不稳定性与 BCS 宏观测度能隙',
        statement: '在费米海表面之上，任意微弱的净吸引相互作用 $V>0$ 都会使两个电子形成能量低于 $2E_F$ 的束缚库珀对；完整 BCS 变分基态在费米面处打开对称能隙 $\\Delta$，并预言普遍无量纲比值 $2\\Delta(0)/(k_B T_c) \\approx 3.53$。',
        proofIdea: '求解费米面外两电子薛定谔方程得束缚能 $E_b \\approx 2\\hbar\\omega_D e^{-2/(N(0)V)}$（关于耦合常数 $V$ 非解析，故常规微扰论完全看不到超导！），再通过博戈留波夫准粒子变换对角化 BCS 哈密顿量。'
      },
      {
        name: '直流/交流约瑟夫森效应与磁通量子化',
        statement: '弱耦合超导结两端宏观相位差 $\\varphi = \\theta_2 - \\theta_1$ 驱动直流超流 $I=I_c\\sin\\varphi$；加恒定电压 $V$ 时相位匀速旋转产生频率 $f = 2eV/h$ 的交流超流，且穿过闭合超导环的磁通严格量子化为 $\\Phi_0 = h/(2e)$ 整数倍。',
        proofIdea: '费曼双态耦合模型 $i\\hbar\\dot{\\psi}_1 = U_1\\psi_1 + K\\psi_2$ 分离实虚部立得双约瑟夫森方程；要求宏观波函数绕环单值 $\\oint \\nabla\\theta\\cdot d\\vec{l} = 2\\pi n$ 即推出磁通量子化（$2e$ 铁证了载流子为电子对）。'
      }
    ],
    prerequisites: ['cnd-band', 'cnd-phonon', 'qm-spin'],
    nextTopics: [],
    historyIds: ['his-bcs', 'his-einstein-bose'],
    milestoneIds: ['his-bcs', 'his-einstein-bose'],
    caseIds: ['case-mri-squid'],
    labId: 'josephson_squid',
    mapPos: { x: 715, y: 436 },
    researchPrompt: '请解析超导量子计算机的核心元件 Transmon 量子比特为何利用约瑟夫森结的非线性电感 $L_J = \\Phi_0/(2\\pi I_c\\cos\\varphi)$ 打破谐振子等间距能级（引入非谐性），从而让微波脉冲能够独立操控 $|0\\rangle\\leftrightarrow|1\\rangle$ 跃迁而不泄漏到 $|2\\rangle$ 态。'
  },
  {
    id: 'cnd-topo',
    pillarId: 'condensed',
    level: 4,
    code: 'CND-04',
    title: '整数量子霍尔效应、陈数与拓扑绝缘体',
    subtitle: 'Integer Quantum Hall Effect, Chern Numbers & Topological Insulators',
    tagline: '超越朗道对称破缺范式：动量空间波函数的拓扑陈数将霍尔电导锁死为基本常数的绝对整数倍',
    formulaLatex: '\\sigma_{xy} = \\nu\\frac{e^2}{h}, \\qquad C_n = \\frac{1}{2\\pi}\\iint_{\\text{BZ}} \\Omega_n(\\vec{k})\\,d^2k \\in \\mathbb{Z}',
    keyEquations: [
      { label: '布里渊区贝里联络与贝里曲率', latex: '\\vec{\\mathcal{A}}_n(\\vec{k}) = i\\langle u_{n\\vec{k}} | \\nabla_{\\vec{k}} u_{n\\vec{k}} \\rangle, \\qquad \\Omega_n(\\vec{k}) = \\nabla_{\\vec{k}} \\times \\vec{\\mathcal{A}}_n(\\vec{k})' },
      { label: '二维电子气强磁场朗道能级', latex: 'E_n = \\hbar\\omega_c\\left(n + \\frac{1}{2}\\right), \\qquad \\omega_c = \\frac{eB}{m^*}' },
      { label: '体边对应原理（手性无耗散边界态）', latex: 'N_{\\text{edge}} = \\Delta C = C_{\\text{bulk}} - C_{\\text{vacuum}}' }
    ],
    intuition: '把一块带脏杂质、形状歪斜的二维半导体放进低温强磁场，你会以为杂质会把霍尔电阻搅得一团糟。1980 年冯·克利青却惊呆了物理学界：霍尔电导踩出一级级极其平坦的台阶，数值精准到十亿分之一地锁死在 $e^2/h$ 的整数倍！索利斯（TKNN）揭开了惊人真相：电子波函数在布里渊区环面上的扭曲程度可以用一个拓扑不变量「陈数」$C$ 来数数——就像你无论怎么揉捏一个甜甜圈，只要不把它撕破，洞的个数永远是整数 $1$。只要不关闭体能隙，杂质缺陷休想撼动这个整数，而在拓扑材料与真空的交界处，能隙被迫闭合，必然涌现出无法被背向散射的“单行道”量子高速公路（手性边界态）。',
    theoremSkeleton: [
      {
        name: 'TKNN 公式与霍尔电导拓扑量子化',
        statement: '二维绝缘体的霍尔电导等于所有被占据能带的贝里曲率在第一布里渊区环面上的积分之和乘以 $e^2/h$，由于闭曲面上的陈数必为整数，电导具有绝对抗微扰的拓扑稳健性。',
        proofIdea: '将久保（Kubo）线性响应公式写为布洛赫态动量导数项，化简为贝里曲率在无边界环面 $T^2$ 上的面积分，由高斯-博内特-陈定理保证结果为 $2\\pi\\mathbb{Z}$。'
      },
      {
        name: '体-边对应与 $\\mathbb{Z}_2$ 时间反演拓扑绝缘体',
        statement: '无需外磁场，强自旋-轨道耦合可在能带反转中诱导出受时间反演对称性保护的 $\\mathbb{Z}_2$ 拓扑绝缘体：体内绝缘，表面/边缘存在自旋-动量锁定的螺旋无能隙狄拉克锥态。',
        proofIdea: '非磁性杂质无法翻转时间反演对 $|\\vec{k},\\uparrow\\rangle$ 与 $|-\\vec{k},\\downarrow\\rangle$ 间的自旋，两条时间反演背散射路径产生 $\\pi$ 贝里相位相消干涉，彻底抑制 $180^\\circ$ 背散射。'
      }
    ],
    prerequisites: ['cnd-band', 'em-gauge', 'qm-spin'],
    nextTopics: [],
    historyIds: ['his-yangmills', 'his-transistor'],
    milestoneIds: ['his-yangmills', 'his-transistor'],
    caseIds: ['case-transistor-band'],
    labId: 'quantum_hall_topo',
    mapPos: { x: 950, y: 436 },
    researchPrompt: '请从整数量子霍尔效应进一步延伸至分数量子霍尔效应（FQHE）与非阿贝尔任意子（如马约拉纳零能模），探讨为何拓扑量子计算通过编织（Braiding）操作能在硬件层面天然免疫局域退相干噪声。'
  },
  {
    id: 'cnd-mott-spin',
    pillarId: 'condensed',
    level: 4,
    code: 'CND-05',
    title: '量子磁性、巨磁阻自旋电子学与莫特强关联电子',
    subtitle: 'Quantum Magnetism, GMR Spintronics & Mott Strongly Correlated Electrons',
    tagline: '当库仑排斥压倒能带跃迁，半满导体竟堵死为莫特绝缘体；而自旋输运开辟超越电荷微电子的新纪元',
    formulaLatex: 'H = -t\\sum_{\\langle i,j\\rangle,\\sigma}\\left(c_{i\\sigma}^\\dagger c_{j\\sigma} + \\text{h.c.}\\right) + U\\sum_i n_{i\\uparrow}n_{i\\downarrow}, \\qquad H_{\\text{Heis}} = -\\sum_{\\langle i,j\\rangle} J_{ij}\\,\\vec{S}_i\\cdot\\vec{S}_j',
    keyEquations: [
      { label: '大 $U/t$ 强关联超交换反铁磁耦合', latex: 'J_{\\text{SE}} = \\frac{4t^2}{U} > 0 \\quad (\\text{半满 Hubbard 态退化为反铁磁海森堡模型})' },
      { label: '巨磁阻（GMR）与隧穿磁阻（TMR）二通道公式', latex: '\\mathrm{MR} = \\frac{R_{\\text{AP}} - R_{\\text{P}}}{R_{\\text{P}}}, \\qquad \\mathrm{TMR} = \\frac{2 P_1 P_2}{1 - P_1 P_2}' },
      { label: '自旋转移力矩（STT）朗道-里夫希兹-吉尔伯特方程', latex: '\\frac{d\\vec{m}}{dt} = -\\gamma\\,\\vec{m}\\times\\vec{H}_{\\text{eff}} + \\alpha\\,\\vec{m}\\times\\frac{d\\vec{m}}{dt} + \\vec{\\tau}_{\\text{STT}}' }
    ],
    intuition: '单电子布洛赫能带理论预言：只要能带半满，晶体必然是导电金属。可现实中氧化镍（NiO）与铜氧化物母体明明是半满能带，却是彻头彻尾的绝缘体！内维尔·莫特一针见血地指出原因在于「电子间强烈的同位库仑排斥 $U$」：当每个格点正好蹲着一个电子、跳到邻位要缴纳巨额排斥“门票费” $U \\gg t$ 时，全晶体的电子就会像早高峰堵死的十字路口一样集体动弹不得（莫特绝缘体）——而轻轻掺杂挪走几个电子腾出空位，反铁磁涨落便立刻孕育出至今仍是凝聚态圣杯的高温超导！与此同时，若把电子的「自旋」而非仅仅「电荷」作为信息载体，利用纳米铁磁多层膜的自旋选择散射（巨磁阻 GMR 与隧穿磁阻 TMR），微小磁场即可剧烈翻转电阻，直接把人类硬盘容量推高千倍并催生断电不丢数据的 MRAM 芯片。',
    theoremSkeleton: [
      {
        name: 'Hubbard 模型莫特金属-绝缘体相变与超交换机理',
        statement: '半满单带 Hubbard 模型由跃迁动能 $t$ 与在位排斥能 $U$ 竞争主导：当 $U/t$ 超过临界值，准粒子权重 $Z\\to 0$，单带劈裂为上下哈伯德带打开莫特能隙；二阶虚拟跃迁诱导相邻反平行自旋能量降低 $4t^2/U$，形成反铁磁超交换。',
        proofIdea: '对 $U \\gg t$ 施行施里弗-沃尔夫（Schrieffer-Wolff）正则变换投影至单占据子空间，泡利原理禁止平行自旋虚跃迁，仅反平行自旋获得 $-4t^2/U$ 能量增益。'
      },
      {
        name: '莫特二电流模型与 GMR / Jullière TMR 磁阻效应',
        statement: '由于电子自旋翻转散射长度远大于纳米多层膜厚度，自旋向上与向下电子如同两条独立并联导线；当两铁磁层磁化平行时多数自旋通道畅通低阻，反平行时两条通道均受强散射导致高阻。',
        proofIdea: '设铁磁层对多数/少数自旋电阻为 $r_\\uparrow, r_\\downarrow$，并联计算平行态总阻 $R_P = \\frac{2r_\\uparrow r_\\downarrow}{r_\\uparrow + r_\\downarrow}$ 与反平行态总阻 $R_{AP} = \\frac{r_\\uparrow + r_\\downarrow}{2}$，立得 $\\mathrm{GMR} = \\frac{(r_\\downarrow - r_\\uparrow)^2}{4r_\\uparrow r_\\downarrow} > 0$。'
      }
    ],
    prerequisites: ['cnd-band', 'qm-spin', 'thm-phase'],
    nextTopics: [],
    historyIds: ['his-transistor', 'his-bcs'],
    milestoneIds: ['his-transistor', 'his-bcs'],
    caseIds: ['case-spintronics-gmr'],
    labId: 'mott_spintronics',
    mapPos: { x: 1175, y: 436 },
    researchPrompt: '请结合铜氧化物高温超导体的空穴掺杂相图（反铁磁莫特绝缘体 → 赝能隙 → d 波高温超导穹顶 → 奇异金属），解释为何单电子能带论在此彻底失效，并探讨魔角双层石墨烯平带强关联体系为破解莫特-超导机制带来的新窗口。'
  },

  // ==================== 7. PARTICLE & NUCLEAR (4) ====================
  {
    id: 'prt-nuclear',
    pillarId: 'particle',
    level: 2,
    code: 'PRT-01',
    title: '原子核结合能、核裂变聚变与劳森判据',
    subtitle: 'Nuclear Binding Energy, Fission-Fusion & Lawson Criterion',
    tagline: '铁-56 踞守核子平均结合能之巅，轻核聚变与重核裂变沿着质量亏损坡道释放百万倍化学能',
    formulaLatex: 'B(Z,A) = \\big[Z m_p + (A-Z)m_n - M_{\\text{nuc}}\\big]c^2, \\qquad n\\,T\\,\\tau_E \\ge 3\\times 10^{21}\\,\\text{keV}\\cdot\\text{s}\\cdot\\text{m}^{-3}',
    keyEquations: [
      { label: '魏茨泽克半经验液滴结合能公式', latex: 'B(A,Z) = a_V A - a_S A^{2/3} - a_C \\frac{Z(Z-1)}{A^{1/3}} - a_A \\frac{(A-2Z)^2}{A} + \\delta(A,Z)' },
      { label: '氘-氚（D-T）聚变核心反应放能', latex: '{}^{2}_{1}\\text{H} + {}^{3}_{1}\\text{H} \\longrightarrow {}^{4}_{2}\\text{He}\\,(3.5\\,\\text{MeV}) + n\\,(14.1\\,\\text{MeV})' },
      { label: '核反应库仑势垒与伽莫夫隧穿峰值', latex: '\\langle\\sigma v\\rangle \\propto \\int_0^\\infty E\\, S(E)\\, \\exp\\!\\left(-\\frac{E}{k_B T} - \\sqrt{\\frac{E_G}{E}}\\right)dE' }
    ],
    intuition: '原子核里的质子全都带正电，按库仑定律本该瞬间炸飞，全靠短程却凶猛百倍的强核力把质子中子死死捆成一团。由于强核力只够得着身旁邻居（饱和性），而库仑斥力却能贯穿全核，小原子核「表面积吃亏」、大原子核「库仑排斥吃亏」，两股力量博弈的黄金平衡点正好落在铁-56 与镍-62！因此，把极轻的氘氚揉成更紧实的氦-4（聚变），或把臃肿的铀-235 劈成两半（裂变），都在朝铁峰攀登，把千分之一级的质量直接按 $E=\\Delta m c^2$ 化作烈焰。但要在地球上点燃“人造太阳”，必须同时把温度烧到 $1.5$ 亿度、把等离子体密度与约束时间拉高，让三重积 $nT\\tau_E$ 跨过劳森点火门槛。',
    theoremSkeleton: [
      {
        name: '液滴模型结合能曲线与双端放能机理',
        statement: '每核子平均结合能 $B/A$ 从氘的 $1.1\\,\\text{MeV}$ 陡升至 ${}^{4}\\text{He}$ 的 $7.07\\,\\text{MeV}$ 并在 $A\\approx 56$ 处达到峰值 $8.79\\,\\text{MeV}$，随后因库仑项 $-a_C Z^2 A^{-1/3}$ 缓慢降至铀的 $7.6\\,\\text{MeV}$。',
        proofIdea: '体积项 $a_V A$ 体现核力饱和，表面张力项 $-a_S A^{2/3}$ 削弱轻核，库仑项压低重核，对称能项迫使轻核 $N\\approx Z$ 而重核中子富余。'
      },
      {
        name: '劳森聚变点火判据与能量平衡推导',
        statement: '磁约束托卡马克要实现自持燃烧（$\\alpha$ 粒子自加热功率 $\\ge$ 韧致辐射与热传导输运损失功率），氘氚等离子体在最佳工作温区 $T\\approx 15\\,\\text{keV}$ 处三重积需超过 $3\\times 10^{21}\\,\\text{keV}\\cdot\\text{s}\\cdot\\text{m}^{-3}$。',
        proofIdea: '写下单位体积功率平衡 $\\frac{1}{4}n^2 \\langle\\sigma v\\rangle E_\\alpha \\ge \\frac{3nk_BT}{\\tau_E} + P_{\\text{brem}}$，整理得 $n\\tau_E \\ge \\frac{12 k_B T}{\\langle\\sigma v\\rangle E_\\alpha}$，两边乘 $T$ 并利用 $\\langle\\sigma v\\rangle/T^2$ 在 $14\\text{–}20\\,\\text{keV}$ 处近乎常数导出三重积。'
      }
    ],
    prerequisites: ['rel-special', 'qm-wave'],
    nextTopics: ['ast-stellar', 'ast-plasma'],
    historyIds: ['his-einstein-sr'],
    milestoneIds: ['his-einstein-sr'],
    caseIds: ['case-tokamak-fusion'],
    labId: 'fusion_tokamak',
    mapPos: { x: 195, y: 510 },
    researchPrompt: '请对比磁约束托卡马克（ITER / EAST，低密度长约束）与惯性约束激光点火（NIF，极高密度纳秒约束）在实现劳森三重积 $nT\\tau_E$ 上的两条截然不同的物理路线，并分析氚自持增殖与第一壁中子辐照损伤两大核心工程物理挑战。'
  },
  {
    id: 'prt-qft',
    pillarId: 'particle',
    level: 3,
    code: 'PRT-02',
    title: '二次量子化、路径积分与费曼图微扰展开',
    subtitle: 'Second Quantization, Path Integrals & Feynman Diagrams',
    tagline: '粒子不再是永恒小球而是量子场的涟漪激发，威尔逊有效场论更以算符量纲计数统领现代物理元语言',
    formulaLatex: '\\langle x_f | e^{-iHt/\\hbar} | x_i \\rangle = \\int \\mathcal{D}x(t)\\, e^{\\frac{i}{\\hbar}S[x]}, \\qquad \\mathcal{L}_{\\text{eff}} = \\mathcal{L}_{d\\le 4} + \\sum_{d>4}\\frac{c_d}{\\Lambda^{d-4}}\\mathcal{O}_d',
    keyEquations: [
      { label: '狄拉克相对论旋量方程', latex: '(i\\hbar\\gamma^\\mu \\partial_\\mu - mc)\\psi = 0, \\qquad \\{\\gamma^\\mu, \\gamma^\\nu\\} = 2\\eta^{\\mu\\nu}' },
      { label: '自由实标量场正则展开（无穷多谐振子）', latex: '\\hat{\\phi}(x) = \\int \\frac{d^3p}{(2\\pi)^3\\sqrt{2E_{\\vec{p}}}}\\left(\\hat{a}_{\\vec{p}} e^{-ip\\cdot x} + \\hat{a}_{\\vec{p}}^\\dagger e^{ip\\cdot x}\\right)' },
      { label: '量子电动力学（QED）拉氏量与电子反常磁矩', latex: '\\mathcal{L}_{\\text{QED}} = \\bar{\\psi}(i\\gamma^\\mu D_\\mu - m)\\psi - \\frac{1}{4}F_{\\mu\\nu}F^{\\mu\\nu}, \\qquad \\frac{g-2}{2} = \\frac{\\alpha}{2\\pi} + O(\\alpha^2)' },
      { label: '威尔逊有效场论（EFT）拉氏量与算符量纲计数', latex: '\\mathcal{L}_{\\text{eff}} = \\mathcal{L}_{d\\le 4} + \\sum_{d>4} \\frac{c_d}{\\Lambda^{d-4}}\\mathcal{O}_d, \\qquad [\\mathcal{O}_d] = d \\; (d<4\\text{相关},\\; d=4\\text{边缘},\\; d>4\\text{无关})' }
    ],
    intuition: '当你把狭义相对论 $E=mc^2$ 塞进量子力学，单粒子理论立刻崩溃：足够高的能量可以凭空变出正负电子对，粒子数根本不守恒！量子场论给出终极升维：宇宙的真正实体不是粒子，而是遍布全时空的电子场、光子场与夸克场；空间每一点都像一只微小的量子谐振子，所谓“一个光子”只是电磁场多了一阶能量激发，“湮灭”不过是振子退回基态。费曼路径积分进一步让粒子同时走遍所有历史并贡献相位 $e^{iS/\\hbar}$，用费曼图把电子磁矩算准到小数点后 12 位。更深层的现代革命来自肯尼斯·威尔逊的「有效场论（EFT）」视野：我们完全不必先破解普朗克尺度的终极理论，才能精准计算原子或对撞机物理——只要把高于截断能标 $\\Lambda$ 的重自由度积分掉，一切未知紫外物理在低能 $E\\ll\\Lambda$ 处都会按算符质量量纲 $d$ 自动排好队，所有 $d>4$ 的高维无关算符被 $(E/\\Lambda)^{d-4}$ 幂次强力压制，只留少数 $d\\le 4$ 项主导现实。有效场论由此成为贯通粒子、凝聚态与引力物理的第一性原理元语言。',
    theoremSkeleton: [
      {
        name: '狄拉克方程与反物质预言',
        statement: '为克服克莱因-戈登方程负概率密度困境，狄拉克将 $E^2=p^2c^2+m^2c^4$ 开平方为一阶时空微分方程，矩阵系数 $\\gamma^\\mu$ 须为 $4\\times 4$，自动导出电子自旋 $1/2$、旋磁比 $g=2$ 以及带正电的反粒子（正电子）。',
        proofIdea: '要求 $(\\alpha\\cdot\\vec{p} + \\beta m)^2 = p^2 + m^2$ 迫使系数满足克利福德反交换代数，最小忠实表示维度为 4（正/负能量 × 自旋上/下），1932 年安德森在宇宙线云室中发现正电子震惊世界。'
      },
      {
        name: '路径积分到经典最小作用量原理的驻相极限',
        statement: '在宏观极限 $S \\gg \\hbar$ 下，泛函积分 $\\int \\mathcal{D}q\\,e^{iS[q]/\\hbar}$ 的相位剧烈振荡相消，唯一幸存的相干贡献来自一阶变分 $\\delta S = 0$ 的经典轨道。',
        proofIdea: '将时间演化算符切成 $N$ 个极小步长 $\\epsilon = t/N$，在每步间插入位置与动量完备基并对高斯动量积分求积，取 $N\\to\\infty$ 得费曼路径积分，再应用驻相近似恢复欧拉-拉格朗日方程。'
      },
      {
        name: '紫外发散与圈图重整化（跑动耦合常数）',
        statement: '高阶费曼圈图包含任意高动量虚粒子积分而出现紫外发散；通过将裸参数吸收进物理测量质量与电荷，可重整化理论（如 QED）在所有能量尺度给出有限预言，并导出耦合常数随能标跑动 $\\alpha(Q^2)$。',
        proofIdea: '真空极化使虚正负电子对屏蔽裸电荷，探测能量越高（距离越近）穿透屏蔽越深，测得有效精细结构常数从 $1/137$ 升至 $Z$ 玻色子质量处的 $1/128$。'
      },
      {
        name: '威尔逊有效场论（EFT）、算符量纲计数与低能解耦定理',
        statement: '在四维自然单位制（$\\hbar=c=1$）下作用量无量纲迫使 $[\\mathcal{L}]=4$，由此锁定场量纲 $[\\phi]=1, [\\psi]=3/2, [A_\\mu]=1$；任意满足低能对称性的局域算符 $\\mathcal{O}_d$ 按质量量纲 $d$ 分为相关算符（$d<4$，低能增长）、边缘算符（$d=4$，对数跑动）与无关算符（$d>4$，低能按 $(E/\\Lambda)^{d-4}$ 幂次衰减）。阿佩尔奎斯特-卡拉佐内（Appelquist-Carazzone）低能解耦定理保证：质量 $\\Lambda \\gg E$ 的重自由度不会破坏低能可预测性，仅以有限重整化常数与高维算符威尔逊系数 $c_d/\\Lambda^{d-4}$ 显现。',
        proofIdea: '在路径积分中将场拆分为轻场 $\\phi_L$ 与重场 $\\Phi_H$，对重场积出有效作用量 $e^{iS_{\\text{eff}}[\\phi_L]} = \\int\\mathcal{D}\\Phi_H\\,e^{iS[\\phi_L,\\Phi_H]}$ 并按局域算符乘积展开 $\\mathcal{L}_{\\text{eff}} = \\mathcal{L}_{d\\le 4} + \\sum_{d>4}\\frac{c_d}{\\Lambda^{d-4}}\\mathcal{O}_d$；这说明“可重整化”并非上帝苛求，而是任何低能理论远离紫外截断 $\\Lambda$ 时必然涌现的普适外貌。'
      }
    ],
    prerequisites: ['mec-lagrange', 'rel-tensor', 'qm-hilbert'],
    nextTopics: ['prt-sm', 'prt-qcd-rg', 'rel-bh-thermo'],
    historyIds: ['his-dirac', 'his-yangmills'],
    milestoneIds: ['his-dirac', 'his-yangmills'],
    caseIds: ['case-qkd-bell'],
    labId: 'feynman_path_qft',
    mapPos: { x: 445, y: 510 },
    researchPrompt: '请结合威尔逊有效场论展开 $\\mathcal{L}_{\\text{eff}} = \\mathcal{L}_{d\\le 4} + \\sum_{d>4}\\frac{c_d}{\\Lambda^{d-4}}\\mathcal{O}_d$ 与算符量纲计数，说明为何我们在不了解普朗克尺度量子引力的前提下仍能把 QED 算准到 12 位有效数字，并对比实时间费曼路径积分与欧几里得统计配分函数的威克转动对偶。'
  },
  {
    id: 'prt-sm',
    pillarId: 'particle',
    level: 4,
    code: 'PRT-03',
    title: '标准模型规范群与希格斯自发对称破缺',
    subtitle: 'Standard Model Gauge Group & Higgs Spontaneous Symmetry Breaking',
    tagline: '以 $SU(3)_C \\times SU(2)_L \\times U(1)_Y$ 规范原理铸就三大基本力，借 $W/Z$ 与希格斯完成费米弱理论 UV 完备',
    formulaLatex: 'G_{\\text{SM}} = SU(3)_C \\times SU(2)_L \\times U(1)_Y, \\qquad \\mathcal{L}_{\\text{YM}} = -\\frac{1}{4} F^a_{\\mu\\nu} F^{a\\mu\\nu}',
    keyEquations: [
      { label: '非阿贝尔杨-米尔斯场强张量（自相互作用项）', latex: 'F^a_{\\mu\\nu} = \\partial_\\mu A^a_\\nu - \\partial_\\nu A^a_\\mu + g f^{abc} A^b_\\mu A^c_\\nu' },
      { label: '费米四费米子低能有效理论与电弱 UV 完备匹配', latex: '\\mathcal{L}_{\\text{Fermi}} = -\\frac{G_F}{\\sqrt{2}}(\\bar{\\psi}_1\\gamma^\\mu P_L\\psi_2)(\\bar{\\psi}_3\\gamma_\\mu P_L\\psi_4), \\qquad \\frac{G_F}{\\sqrt{2}} = \\frac{g^2}{8M_W^2} = \\frac{1}{2v^2}' },
      { label: '希格斯墨西哥帽势能与真空期望值', latex: 'V(\\Phi) = -\\mu^2 \\Phi^\\dagger \\Phi + \\lambda (\\Phi^\\dagger \\Phi)^2, \\qquad v = \\sqrt{\\frac{\\mu^2}{\\lambda}} \\approx 246\\,\\text{GeV}' },
      { label: 'QCD 渐近自由贝塔函数（强耦合随能标减弱）', latex: '\\beta(g_s) = -\\frac{g_s^3}{16\\pi^2}\\left(11 - \\frac{2}{3}n_f\\right) < 0' }
    ],
    intuition: '电弱统一的诞生是现代物理「有效场论（EFT）→ UV 完备」最教科书级的破局范例！在低能 $\\beta$ 衰变中，费米把弱核力写成一个 $d=6$ 四费米子点接触有效理论，耦合常数 $G_F \\sim 1/M_W^2$ 带负质量量纲；可一旦把对撞能量推高到 $E \\sim G_F^{-1/2} \\sim 300\\,\\text{GeV}$，散射振幅按 $G_F E^2$ 飙升并彻底击穿概率守恒的幺正性红线！要挽救幺正性，大自然必须把点接触拆解为非阿贝尔杨-米尔斯规范群 $SU(2)_L\\times U(1)_Y$ 传递的重矢量玻色子 $W^\\pm, Z^0$——但规范对称性本身禁止规范玻色子带质量，而重 $W_L W_L$ 纵向散射依然在 $\\text{TeV}$ 处发散。希格斯机制用真空自发对称破缺一剑定乾坤：真空滑入墨西哥帽底圈（$v\\approx 246\\,\\text{GeV}$），让光子以光速裸奔、$W/Z$ 吃掉戈德斯通自由度变重，再由 $125\\,\\text{GeV}$ 希格斯粒子精准抵消纵向散射发散，最终铸就严丝合缝的可重整化电弱 UV 完备理论！',
    theoremSkeleton: [
      {
        name: '杨-米尔斯非阿贝尔规范不变性与胶子自耦合',
        statement: '要求物质场在局域非阿贝尔群 $U(x)=e^{i\\alpha^a(x)T^a}$ 下不变，协变导数 $D_\\mu = \\partial_\\mu - ig A^a_\\mu T^a$ 的对易子给出含二次非线性项 $gf^{abc}A^b_\\mu A^c_\\nu$ 的场强张量，表明规范玻色子自身携带规范荷并彼此作用。',
        proofIdea: '计算 $[D_\\mu, D_\\nu]\\psi = -ig F^a_{\\mu\\nu}T^a\\psi$，群生成元非对易 $[T^b, T^c] = i f^{abc} T^a$ 直接生出三胶子与四胶子相互作用顶点，导致 QCD 反屏蔽与渐近自由。'
      },
      {
        name: '费米四费米子 EFT 幺正性危机与电弱规范-希格斯 UV 完备',
        statement: '低能弱作用费米算符 $(\\bar{\\psi}\\gamma^\\mu P_L\\psi)^2$ 质量量纲 $d=6$，其耦合 $[G_F]=M^{-2}$ 属无关算符，导致散射截面 $\\sigma \\sim G_F^2 E^2$ 在 $E \\sim G_F^{-1/2} \\approx 293\\,\\text{GeV}$ 处破坏微扰幺正性；引入 $W^\\pm/Z^0$ 规范玻色子与希格斯标量场即可在紫外彻底恢复幺正性与可重整化。',
        proofIdea: '重矢量玻色子交换振幅 $\\frac{g^2}{q^2 - M_W^2}$ 在低能 $q^2\\ll M_W^2$ 处自然坍缩匹配 $G_F/\\sqrt{2}=g^2/(8M_W^2)$，高能下按 $1/q^2$ 压制四费米子发散；而残余纵向规范玻色子 $W_L W_L$ 散射的 $E^2/v^2$ 发散项由 $125\\,\\text{GeV}$ 希格斯交换精确抵消，完成教科书级 EFT 破局。'
      },
      {
        name: '电弱统一与希格斯-安德森机制',
        statement: '标量二重态 $\\Phi$ 获得非零真空期望值 $\\langle\\Phi\\rangle = (0, v/\\sqrt{2})^T$，将 $SU(2)_L\\times U(1)_Y$ 破缺为剩余电磁对称群 $U(1)_{\\text{EM}}$，生成 $m_W = gv/2$、$m_Z = m_W/\\cos\\theta_W$、无质量光子与 $125\\,\\text{GeV}$ 希格斯玻色子。',
        proofIdea: '展开动能项 $|D_\\mu\\Phi|^2$，三个戈德斯通模通过幺正规范转化为 $W^\\pm, Z^0$ 的纵向极化态，2012 年 LHC 的 ATLAS 与 CMS 实验证实希格斯玻色子存在。'
      }
    ],
    prerequisites: ['prt-qft', 'em-gauge', 'thm-phase'],
    nextTopics: ['prt-sym', 'prt-qcd-rg'],
    historyIds: ['his-yangmills', 'his-bcs', 'his-qcd-hawking'],
    milestoneIds: ['his-yangmills', 'his-bcs', 'his-qcd-hawking'],
    caseIds: ['case-tokamak-fusion'],
    labId: 'higgs_mexican_hat',
    mapPos: { x: 695, y: 510 },
    researchPrompt: '请沿着“费米 $d=6$ 四费米子 EFT 在 $E\\sim 300\\,\\text{GeV}$ 破坏幺正性 → 引入 $W/Z$ 与希格斯实现 UV 完备”的逻辑链条，深刻对比超导体迈斯纳效应与粒子物理希格斯机制的同构性，并探讨当代物理如何用标准模型有效场论（SMEFT）搜寻更高能标的新物理。'
  },
  {
    id: 'prt-sym',
    pillarId: 'particle',
    level: 4,
    code: 'PRT-04',
    title: 'CPT 守恒、宇称不守恒与超出标准模型探索',
    subtitle: 'CPT Theorem, Parity Violation & Physics Beyond the Standard Model',
    tagline: '弱相互作用竟能分辨左右手镜像，而暗物质、中微子质量与量子引力仍在标准模型疆界外呼唤新革命',
    formulaLatex: '\\Theta = \\mathcal{C}\\mathcal{P}\\mathcal{T}, \\qquad [\\Theta, \\hat{H}] = 0, \\qquad P(\\nu_\\alpha \\to \\nu_\\beta) = \\sin^2(2\\theta)\\sin^2\\!\\left(\\frac{\\Delta m^2 L}{4E}\\right)',
    keyEquations: [
      { label: '弱作用最大宇称破缺 $V-A$ 流结构', latex: 'J^\\mu_{\\text{weak}} = \\bar{\\psi}_\\nu \\gamma^\\mu (1 - \\gamma^5)\\psi_e \\quad (\\text{仅耦合左手粒子与右手反粒子})' },
      { label: '萨哈罗夫宇宙重子不对称三条件', latex: '\\text{(1) 重子数破缺} \\;+\\; \\text{(2) C 与 CP 破缺} \\;+\\; \\text{(3) 偏离热平衡}' },
      { label: '普朗克量子引力特征标度', latex: '\\ell_P = \\sqrt{\\frac{\\hbar G}{c^3}} \\approx 1.616\\times 10^{-35}\\,\\text{m}, \\qquad M_P = \\sqrt{\\frac{\\hbar c}{G}} \\approx 1.22\\times 10^{19}\\,\\text{GeV}/c^2' }
    ],
    intuition: '人们曾深信自然律是绝对左右对称的——把任何物理实验放进镜子里看，镜中画面也必然合法。1956 年李政道与杨振宁敏锐指出强电磁力虽守恒宇称，弱力却从未被检验；吴健雄随即将极化钴-60 冷却到接近绝对零度，惊人地发现 $\\beta$ 衰变电子压倒性地偏向核自旋相反一侧射出——宇宙在弱力层面天生是个「左撇子」！随后发现的 CP 破缺更是解开“为何大爆炸后正物质险胜反物质、留下了我们星系”的关键线索。尽管如此，标准模型仍无法解释占据宇宙质量 85% 的暗物质、导致中微子变身振荡的非零质量，以及广义相对论与量子场论在普朗克尺度的根本冲突——物理学下一场大统一仍在前方等待破局。',
    theoremSkeleton: [
      {
        name: '宇称不守恒与 CPT 联合守恒定理',
        statement: '弱相互作用最大程度破缺空间反演 $P$ 与电荷共轭 $C$，且夸克 CKM 相位导致 $CP$ 破缺；但任何满足洛伦兹不变性、局域性与厄米性的量子场论必然严格保持联合变换 $CPT$ 不变，确保粒子与反粒子质量、寿命严格相等。',
        proofIdea: '吴健雄 ${}^{60}\\text{Co}$ 实验测量赝标量 $\\langle \\vec{J}\\cdot\\vec{p}_e \\rangle \\ne 0$ 直接证伪弱作用宇称守恒；吕德斯-泡利 CPT 定理通过将空间时间全反演解析延拓为复洛伦兹群旋转证明。'
      },
      {
        name: '中微子振荡与超出标准模型（BSM）铁证',
        statement: '太阳与大气中微子在飞行中周期性切换味道（$\\nu_e \\leftrightarrow \\nu_\\mu \\leftrightarrow \\nu_\\tau$），确凿证明中微子质量本征态非简并且至少两种中微子质量非零，直接突破原始无质量中微子标准模型。',
        proofIdea: '味道本征态为质量本征态的 PMNS 幺正叠加 $|\\nu_\\alpha\\rangle = \\sum_i U_{\\alpha i}|\\nu_i\\rangle$，不同质量成分以不同相位 $e^{-iE_i t}$ 演化产生宏观距离上的量子干涉拍频。'
      }
    ],
    prerequisites: ['prt-sm', 'qm-spin'],
    nextTopics: [],
    historyIds: ['his-wu-parity', 'his-yangmills', 'his-noether'],
    milestoneIds: ['his-wu-parity', 'his-yangmills', 'his-noether'],
    caseIds: ['case-gw-cosmo'],
    labId: 'wu_parity_neutrino',
    mapPos: { x: 1165, y: 510 },
    researchPrompt: '请系统梳理当前超出标准模型（BSM）的四大核心未解谜题——暗物质候选者（WIMP vs 轴子 Axion）、中微子狄拉克/马约拉纳性质、强 CP 问题与级列问题（Hierarchy Problem），并比较下一代对撞机与地下极深探测实验的检验路径。'
  },
  {
    id: 'prt-qcd-rg',
    pillarId: 'particle',
    level: 4,
    code: 'PRT-05',
    title: '量子色动力学 QCD、夸克禁闭与重整化群流',
    subtitle: 'Quantum Chromodynamics, Quark Confinement & Renormalization Group Flow',
    tagline: '胶子自耦合引发真空反屏蔽，借重整化群流串联高能渐近自由夸克与低能手征有效场论核子自由度',
    formulaLatex: '\\alpha_s(Q^2) = \\frac{12\\pi}{(33 - 2n_f)\\ln(Q^2 / \\Lambda_{\\text{QCD}}^2)}, \\qquad V_{q\\bar{q}}(r) = -\\frac{4\\alpha_s}{3r} + \\sigma r',
    keyEquations: [
      { label: 'SU(3) 量子色动力学拉格朗日密度', latex: '\\mathcal{L}_{\\text{QCD}} = \\sum_f \\bar{\\psi}_f(i\\gamma^\\mu D_\\mu - m_f)\\psi_f - \\frac{1}{4} G^a_{\\mu\\nu} G^{a\\mu\\nu}' },
      { label: '单圈 QCD 贝塔函数与渐近自由判据', latex: '\\mu\\frac{dg_s}{d\\mu} = \\beta(g_s) = -\\frac{g_s^3}{16\\pi^2}\\left(11 - \\frac{2}{3}n_f\\right) < 0 \\quad (n_f \\le 16)' },
      { label: '威尔逊圈面积律与夸克通量管弦张力', latex: '\\langle W(C) \\rangle \\sim \\exp\\!\\left(-\\sigma\\,\\text{Area}(C)\\right), \\qquad \\sigma \\approx 0.9\\,\\text{GeV/fm}' },
      { label: '低能手征有效场论（ChPT）标度匹配', latex: '\\mathcal{L}_{\\chi\\text{PT}} = \\frac{f_\\pi^2}{4}\\operatorname{Tr}(\\partial_\\mu U^\\dagger \\partial^\\mu U) + \\cdots, \\qquad U = \\exp\\!\\left(\\frac{i\\,\\vec{\\tau}\\cdot\\vec{\\pi}}{f_\\pi}\\right), \\qquad \\Lambda_\\chi \\approx 4\\pi f_\\pi \\sim 1\\,\\text{GeV}' }
    ],
    intuition: '在电磁学里，光子本身不带电荷，真空中涨落出的虚正负电子对会把裸电荷一层层“屏蔽”起来，因此靠得越近、电磁力越强。可强相互作用的载体「胶子」自己竟然携带色荷！胶子之间彼此拉扯形成了一层惊人的「反屏蔽」云，把强力行为彻底翻转过来：在高能对撞机极短距离下（$Q \\gg \\Lambda_{\\text{QCD}} \\approx 200\\,\\text{MeV}$），耦合常数 $\\alpha_s(Q)$ 趋近于零，夸克像自由粒子般无拘无束（渐近自由）；可当你试图把一对夸克强行拉开，它们之间的色电场被胶子自作用挤压成一根粗细恒定的「色通量管」，拉力恒为惊人的 $14$ 吨（$\\sigma \\approx 0.9\\,\\text{GeV/fm}$）！不等你拉断，储存的能量就足以凭空生出一对新夸克反夸克——宇宙中质子中子超过 $98\\%$ 的质量竟源自这股剧烈跃动的胶子场动能。更深刻的是重整化群流与 EFT 标度切换：跨越 $\\Lambda_\\chi \\approx 4\\pi f_\\pi \\sim 1\\,\\text{GeV}$ 往下进入原子核低能区，微扰夸克-胶子自由度完全退耦，大自然无缝交棒给手征对称性自发破缺产生的轻 $\\pi$ 介子与核子，由手征有效场论（$\\chi\\text{EFT}$）精准谱写核力！',
    theoremSkeleton: [
      {
        name: '非阿贝尔反屏蔽与渐近自由定理（格罗斯-波利策-维尔切克）',
        statement: '在四维量子场论中，唯有非阿贝尔规范理论在费米子味数 $n_f < \\frac{11}{2}N_c$ 时具有负贝塔函数 $\\beta(g)<0$，导致强耦合常数 $\\alpha_s(Q)$ 随探测能量 $Q$ 升高而对数趋零。',
        proofIdea: '单圈真空极化中，夸克圈贡献正的屏蔽项 $+\\frac{2}{3}n_f$，而胶子自耦合圈贡献压倒性的负反屏蔽项 $-11$（来自色顺磁极化主导），从而完美解释了 SLAC 深度非弹性散射中“部分子近乎自由”的实验铁证。'
      },
      {
        name: '色通量管夸克禁闭与格点 QCD 威尔逊面积律',
        statement: '低能非微扰区 $\\alpha_s \\sim O(1)$，静态夸克-反夸克势呈康奈尔线性禁闭势 $V(r) = -\\frac{4\\alpha_s}{3r} + \\sigma r$；在欧几里得时空威尔逊圈期望值按回路所围面积指数衰减 $\\langle W(C)\\rangle \\sim e^{-\\sigma R T}$。',
        proofIdea: '对色通量管模型，单位长度储能恒为弦张力 $\\sigma$，当 $\\sigma r > 2m_q c^2$ 时真空发生施温格型夸克对生，断裂为两只独立色单态介子，故孤立自由夸克永不可见。'
      },
      {
        name: '威尔逊重整化群流与跨物理学科普适框架',
        statement: '物理耦合常数并非绝对死板常数，而是随观测能标 $\\mu$ 沿重整化群方程 $\\mu\\frac{dg_i}{d\\mu}=\\beta_i(g)$ 流动的轨道；高能物理紫外不动点（渐近自由）与统计相变红外不动点（临界普适类）共享同一数学结构。',
        proofIdea: '逐步积分掉高动量薄壳层自由度 $\\Lambda/b < |k| < \\Lambda$ 并重标度场量，将算符按标度维数分为相关、边缘与无关三类，解释为何有效场论在低能下对未知高能紫外细节高度不敏感。'
      },
      {
        name: '跨尺度 EFT 标度匹配：从微扰夸克-胶子到手征有效场论',
        statement: '在重味阈值（$m_t, m_b, m_c$）逐级积分重夸克并匹配跑动耦合 $\\alpha_s^{(n_f)}(\\mu)$；当能标降至手征截断 $\\Lambda_\\chi \\approx 4\\pi f_\\pi \\approx 1.16\\,\\text{GeV}$ 以下，夸克凝聚 $\\langle\\bar{q}q\\rangle\\neq 0$ 自发破缺近似手征对称性 $SU(2)_L\\times SU(2)_R\\to SU(2)_V$，有效自由度由夸克-胶子整体切换为赝戈德斯通 $\\pi$ 介子与核子，按动量比 $(p/\\Lambda_\\chi)^n$ 展开构成手征有效场论（$\\chi\\text{EFT}$）。',
        proofIdea: '微扰 QCD 在 $\\mu\\sim\\Lambda_{\\text{QCD}}$ 遭遇朗道极点失效，但低能核子散射并不需要强行微扰展开胶子——只需在边界标度处通过非微扰格点 QCD 或实验拟合定出有限个低能常数（LECs），即可将高能 QCD 严格无缝衔接至低能核力与原子核结构。'
      }
    ],
    prerequisites: ['prt-qft', 'prt-sm', 'thm-phase'],
    nextTopics: [],
    historyIds: ['his-yangmills', 'his-qcd-hawking'],
    milestoneIds: ['his-yangmills', 'his-qcd-hawking'],
    caseIds: ['case-tokamak-fusion'],
    labId: 'qcd_running_rg',
    mapPos: { x: 935, y: 510 },
    researchPrompt: '请结合 QCD 重整化群流与 EFT 标度匹配，说明自然界如何从高能渐近自由的夸克-胶子描述无缝切换至低能手征有效场论（$\\pi$ 介子与核子自由度），并解释为何质子质量（$938\\,\\text{MeV}$）竟是其三个价夸克希格斯质量之和的一百倍。'
  },

  // ==================== 8. ASTROPHYSICS & FLUIDS (4) ====================
  {
    id: 'ast-fluid',
    pillarId: 'astrophysics',
    level: 2,
    code: 'AST-01',
    title: '纳维-斯托克斯方程、伯努利升力与雷诺湍流',
    subtitle: 'Navier-Stokes Equations, Bernoulli Lift & Reynolds Turbulence',
    tagline: '把牛顿定律写进随流体漂流的连续介质，惯性与粘性的博弈掌管着从机翼升力到星云漩涡的一切流动',
    formulaLatex: '\\rho\\left(\\frac{\\partial \\vec{v}}{\\partial t} + (\\vec{v}\\cdot\\nabla)\\vec{v}\\right) = -\\nabla P + \\mu\\nabla^2\\vec{v} + \\vec{f}, \\qquad \\mathrm{Re} = \\frac{\\rho v L}{\\mu}',
    keyEquations: [
      { label: '不可压缩定常流伯努利能量守恒', latex: 'P + \\frac{1}{2}\\rho v^2 + \\rho g h = \\text{const}, \\qquad \\nabla\\cdot\\vec{v} = 0' },
      { label: '库塔-茹科夫斯基环量升力定理', latex: 'L\' = \\rho v_\\infty \\Gamma, \\qquad \\Gamma = \\oint \\vec{v}\\cdot d\\vec{l}' },
      { label: '柯尔莫哥洛夫湍流能量级串 $k^{-5/3}$ 谱', latex: 'E(k) = C_K \\varepsilon^{2/3} k^{-5/3}' }
    ],
    intuition: '流体力学本质上就是披着偏微分方程外衣的牛顿第二定律：方程右边是压强梯度推力与粘滞摩擦力，左边却藏着一个令千禧年数学家头疼至今的非线性恶魔——对流加速度项 $(\\vec{v}\\cdot\\nabla)\\vec{v}$。当粘性占优（低雷诺数 $\\mathrm{Re}$），蜂蜜般丝滑的层流循规蹈矩；可一旦流速拉高、惯性挣脱粘性缰绳，微小扰动就会被非线性项撕扯出层层叠叠的涡旋，能量像瀑布一样从大涡跌向小涡直到在微观尺度化为热耗散（湍流级串）。而飞机冲天而起的秘密，正是机翼攻角与后缘库塔条件在流场中锁住净环量 $\\Gamma$，让上下翼面拉开流速差与压强差！',
    theoremSkeleton: [
      {
        name: '伯努利原理与库塔-茹科夫斯基环量升力机制',
        statement: '无粘不可压缩定常流沿流线总压守恒；绕翼型存在非零环量 $\\Gamma$ 时，单位翼展升力严格为 $L\' = \\rho v_\\infty \\Gamma$，且升力形成同时伴随向下的气流偏转（动量反作用）。',
        proofIdea: '对欧拉方程应用矢量恒等式 $(\\vec{v}\\cdot\\nabla)\\vec{v} = \\nabla(v^2/2) - \\vec{v}\\times(\\nabla\\times\\vec{v})$ 沿流线积分即得伯努利方程；在复势理论中用布拉修斯留数定理沿翼型闭环积分压强即导出 $L\' = \\rho v_\\infty\\Gamma$。'
      },
      {
        name: '无量纲雷诺数相似律与普朗特边界层理论',
        statement: '将纳维-斯托克斯方程无量纲化后，流动形态唯一由惯性力与粘性力之比 $\\mathrm{Re} = \\rho v L / \\mu$ 主导；高雷诺数下粘性效应集中在紧贴物面的薄边界层 $\\delta \\sim L/\\sqrt{\\mathrm{Re}}$ 内，边界层分离直接诱发失速与压差阻力。',
        proofIdea: '通过量级分析匹配外部无粘势流与壁面无滑移条件，化解了曾困扰经典流体力学百年的“达朗贝尔零阻力佯谬”。'
      }
    ],
    prerequisites: ['mec-newton', 'thm-laws'],
    nextTopics: ['ast-stellar', 'ast-plasma', 'ast-nonlinear'],
    historyIds: ['his-newton', 'his-lagrange'],
    milestoneIds: ['his-newton', 'his-lagrange'],
    caseIds: ['case-wing-fluid'],
    labId: 'fluid_bernoulli',
    mapPos: { x: 175, y: 584 },
    researchPrompt: '请澄清科普中常见的“等时到达理论”对机翼升力的错误解释，从纳维-斯托克斯方程、库塔后缘条件、起动涡与环量守恒的物理闭环严格阐明机翼升力成因，并解释为何翼尖涡流会导致诱导阻力及小翼（Winglet）的减阻原理。'
  },
  {
    id: 'ast-stellar',
    pillarId: 'astrophysics',
    level: 3,
    code: 'AST-02',
    title: '恒星静力平衡、电子简并压与钱德拉塞卡极限',
    subtitle: 'Stellar Hydrostatic Equilibrium, Degeneracy Pressure & Chandrasekhar Limit',
    tagline: '恒星一生是引力坍缩与热压、量子简并压的拉锯战；超过 1.44 倍太阳质量，相对论量子压彻底失守',
    formulaLatex: '\\frac{dP}{dr} = -\\frac{G M(r)\\rho(r)}{r^2}, \\qquad M_{\\text{Ch}} \\approx 1.44\\, M_\\odot \\propto \\left(\\frac{\\hbar c}{G}\\right)^{3/2}\\frac{1}{m_p^2}',
    keyEquations: [
      { label: '恒星维里定理（引力负热容奇观）', latex: '2K_{\\text{th}} + U_{\\text{grav}} = 0 \\implies E_{\\text{tot}} = -K_{\\text{th}} = \\frac{1}{2}U_{\\text{grav}} < 0' },
      { label: '非相对论与极端相对论费米简并压', latex: 'P_{\\text{NR}} \\propto \\frac{\\hbar^2}{m_e}\\rho^{5/3}, \\qquad P_{\\text{ER}} \\propto \\hbar c\\,\\rho^{4/3}' },
      { label: '爱丁顿光度辐射压上限', latex: 'L_{\\text{Edd}} = \\frac{4\\pi G M m_p c}{\\sigma_T}' }
    ],
    intuition: '太阳为什么没有在自身庞大引力下几十分钟内塌成一团，也没有像氢弹一样瞬间炸飞？答案是维里定理赋予恒星的奇妙“负热容”温控机制：核心核聚变放慢时，引力稍占上风将核心压紧，反而使温度升高、核反应加速顶回去！可当燃料烧尽、热压力彻底熄火，是什么托住了地球大小却塞进整个太阳质量的白矮星？竟然是纯粹的量子力学——泡利不相容原理死活不让电子挤进同一量子态，硬生生顶出一堵无视温度的「电子简并压」。但 19 岁的钱德拉塞卡算出了惊世结局：一旦白矮星质量越过 $1.44\\,M_\\odot$，电子被迫加速到接近光速，简并压物态方程从 $\\rho^{5/3}$ 软化为 $\\rho^{4/3}$，再也敌不过同样按 $\\rho^{4/3}$ 暴涨的自引力，恒星瞬间崩塌引爆 Ia 型超新星，坍缩成中子星乃至黑洞！',
    theoremSkeleton: [
      {
        name: '流体静力平衡与维里定理负热容反馈',
        statement: '自引力理想气体球满足 $dP/dr = -GM(r)\\rho/r^2$，乘以 $4\\pi r^3$ 全星积分导出 $2K+U=0$，故系统辐射失能（$\\Delta E<0$）反令热动能上升（$\\Delta K = -\\Delta E > 0$）。',
        proofIdea: '对静力平衡方程分部积分得到压强体积分与引力结合能的精确比例关系，说明恒星本质上是自带负反馈阀门的巨型核聚变反应堆。'
      },
      {
        name: '钱德拉塞卡极限的量纲与变分证明',
        statement: '当白矮星质量 $M$ 超过 $M_{\\text{Ch}} \\sim (\\hbar c/G)^{3/2}/m_p^2 \\approx 1.44\\,M_\\odot$ 时，极端相对论电子简并动能 $E_F \\propto N^{4/3}\\hbar c/R$ 与引力势能 $-GM^2/R$ 具有相同的 $1/R$ 标度，总能量对 $R$ 无下界极小值，平衡彻底丧失。',
        proofIdea: '写出总能量 $E(R) = \\frac{A N^{4/3}\\hbar c}{R} - \\frac{B G N^2 m_p^2}{R}$，要求 $E(R)$ 系数为正防止 $R\\to 0$ 坍缩，直接解出临界重子数 $N_{\\max} \\sim (\\hbar c / (G m_p^2))^{3/2}$。'
      }
    ],
    prerequisites: ['ast-fluid', 'thm-boltzmann', 'prt-nuclear'],
    nextTopics: [],
    historyIds: ['his-dirac', 'his-einstein-gr'],
    milestoneIds: ['his-dirac', 'his-einstein-gr'],
    caseIds: ['case-tokamak-fusion', 'case-gps-blackhole'],
    labId: 'stellar_chandrasekhar',
    mapPos: { x: 430, y: 584 },
    researchPrompt: '请从钱德拉塞卡质量极限出发，解释为何 Ia 型超新星具有近乎一致的峰值绝对星等，从而充当宇宙学“标准烛光”帮助天文学家在 1998 年意外发现宇宙加速膨胀与暗能量；并对比中子星托尔曼-奥本海默-沃尔科夫（TOV）质量上限。'
  },
  {
    id: 'ast-cosmo',
    pillarId: 'astrophysics',
    level: 3,
    code: 'AST-03',
    title: '弗里德曼方程、宇宙微波背景与暗能量膨胀',
    subtitle: 'Friedmann Equations, Cosmic Microwave Background & Dark Energy',
    tagline: '宇宙学原理把爱因斯坦场方程化作尺度因子 $a(t)$ 的演化史诗，从大爆炸余晖直抵加速膨胀之谜',
    formulaLatex: '\\left(\\frac{\\dot{a}}{a}\\right)^2 = \\frac{8\\pi G}{3}\\rho - \\frac{kc^2}{a^2} + \\frac{\\Lambda c^2}{3}, \\qquad \\frac{\\ddot{a}}{a} = -\\frac{4\\pi G}{3}\\left(\\rho + \\frac{3P}{c^2}\\right) + \\frac{\\Lambda c^2}{3}',
    keyEquations: [
      { label: '哈勃-勒梅特定律与宇宙学红移', latex: 'H(t) = \\frac{\\dot{a}}{a}, \\qquad 1 + z = \\frac{\\lambda_{\\text{obs}}}{\\lambda_{\\text{emit}}} = \\frac{a(t_0)}{a(t_e)}' },
      { label: '宇宙流体连续性与组分稀释标度律', latex: '\\dot{\\rho} + 3H\\left(\\rho + \\frac{P}{c^2}\\right) = 0 \\implies \\rho_m \\propto a^{-3},\\; \\rho_r \\propto a^{-4},\\; \\rho_\\Lambda = \\text{const}' },
      { label: '$\\Lambda$CDM 宇宙临界密度参数分解', latex: '\\Omega_m + \\Omega_r + \\Omega_\\Lambda + \\Omega_k = 1 \\quad (\\Omega_\\Lambda \\approx 0.685,\\; \\Omega_m \\approx 0.315)' }
    ],
    intuition: '宇宙膨胀并不是星系在空荡荡的三维空间里向四周爆炸飞散，而是时空网格本身像烤发中的葡萄干面包一样均匀拉伸！将大尺度均匀各向同性的 FLRW 度规代入爱因斯坦场方程，整部 138 亿年的宇宙演化史竟浓缩成两条弗里德曼微分方程：早期辐射压主宰，随后物质引力接管减速膨胀；在宇宙 38 万岁时电子与质子复合，空间瞬间透明，释放出如今冷却至 $2.725\\,\\text{K}$ 的完美黑体微波背景余晖（CMB），上面十万分之一的微小温差就是后来所有星系的种子。最令人震撼的是，当物质被稀释到足够稀薄，能量密度永不稀释的真空暗能量 $\\Lambda$（具负压强 $P=-\\rho c^2$）反客为主，把宇宙推入加速膨胀时代。',
    theoremSkeleton: [
      {
        name: 'FLRW 度规与弗里德曼动力学方程推导',
        statement: '基于大尺度均匀各向同性（宇宙学原理），时空线元唯一取 $ds^2 = -c^2dt^2 + a^2(t)[\\frac{dr^2}{1-kr^2}+r^2d\\Omega^2]$；代入爱因斯坦场方程得膨胀率方程与加速度方程，表明压强 $P$ 同样贡献引力源（$\\rho + 3P/c^2$）。',
        proofIdea: '计算 FLRW 度规的爱因斯坦张量 $G_{00}$ 与 $G_{ii}$，联立理想流体能动张量 $T^\\mu{}_\\nu = \\operatorname{diag}(-\\rho c^2, P, P, P)$ 导出两式；当状态方程 $w = P/(\\rho c^2) < -1/3$ 时 $\\ddot{a} > 0$，触发加速膨胀。'
      },
      {
        name: '宇宙微波背景声学峰与空间平直性测量',
        statement: 'CMB 角功率谱的第一声学峰位于多极矩 $\\ell \\approx 220$（角尺度 $\\sim 1^\\circ$），作为已知物理尺度的“标准尺”精确证实可观测宇宙空间曲率 $|\\Omega_k| < 0.005$ 极度平直，且重子仅占总能量的 $\\sim 5\\%$。',
        proofIdea: '早期光子-重子等离子体中引力坍缩与辐射压对抗激起声波振荡，复合瞬间冻结的声学视界尺度投影到今日天球，其张角对空间几何曲率高度敏感，普朗克卫星数据锁定了精准 $\\Lambda$CDM 参数。'
      }
    ],
    prerequisites: ['rel-gr', 'thm-boltzmann'],
    nextTopics: [],
    historyIds: ['his-einstein-gr', 'his-planck'],
    milestoneIds: ['his-einstein-gr', 'his-planck'],
    caseIds: ['case-gw-cosmo', 'case-eht-kerr'],
    labId: 'friedmann_cosmos',
    mapPos: { x: 675, y: 584 },
    researchPrompt: '请探讨当今宇宙学最引人注目的“哈勃张力（Hubble Tension）”——为何由早期 CMB 推算出的 $H_0 \\approx 67.4\\,\\text{km/s/Mpc}$ 与晚期造父变星/超新星局域测量的 $H_0 \\approx 73.0\\,\\text{km/s/Mpc}$ 存在超过 $5\\sigma$ 偏离，以及引力波“标准汽笛”如何充当独立仲裁者。'
  },
  {
    id: 'ast-plasma',
    pillarId: 'astrophysics',
    level: 4,
    code: 'AST-04',
    title: '磁流体力学 MHD、等离子体约束与阿尔文波',
    subtitle: 'Magnetohydrodynamics, Plasma Confinement & Alfvén Waves',
    tagline: '宇宙中 99% 的可见物质处于电离等离子体态，磁力线像弹性琴弦般被冻结在导电流体中共同舞动',
    formulaLatex: '\\frac{\\partial \\vec{B}}{\\partial t} = \\nabla \\times (\\vec{v} \\times \\vec{B}) + \\eta \\nabla^2 \\vec{B}, \\qquad v_A = \\frac{B}{\\sqrt{\\mu_0 \\rho}}',
    keyEquations: [
      { label: '磁流体动量方程（磁压与磁张力分解）', latex: '\\rho\\frac{d\\vec{v}}{dt} = -\\nabla\\!\\left(P + \\frac{B^2}{2\\mu_0}\\right) + \\frac{1}{\\mu_0}(\\vec{B}\\cdot\\nabla)\\vec{B}' },
      { label: '等离子体德拜屏蔽长度与朗缪尔频率', latex: '\\lambda_D = \\sqrt{\\frac{\\varepsilon_0 k_B T_e}{n_e e^2}}, \\qquad \\omega_{pe} = \\sqrt{\\frac{n_e e^2}{\\varepsilon_0 m_e}}' },
      { label: '托卡马克磁面平衡与安全因子', latex: '\\nabla P = \\vec{J}\\times\\vec{B}, \\qquad q(r) = \\frac{r B_\\phi}{R_0 B_\\theta} > 1' }
    ],
    intuition: '普通气体分子只靠直接碰面说话，但高温电离的等离子体由自由电子与正离子构成，彼此靠长程电磁场隔空呼应，表现出强烈的集体律动！将麦克斯韦方程与纳维-斯托克斯方程合二为一，就诞生了磁流体力学（MHD）。在极高电导率的太阳日冕或托卡马克核心里，阿尔文磁冻结定理发挥神威：磁力线就像紧紧缝进导电流体里的橡皮筋，流体往哪走就拽着磁力线往哪弯；反过来，被拉弯的磁力线又靠磁张力猛烈弹回，激起沿磁场飞驰的横波——阿尔文波。而一旦方向相反的磁力线在薄电流片处被强行挤压断开重联，巨量磁能便在瞬间引爆成太阳耀斑与地磁暴！',
    theoremSkeleton: [
      {
        name: '阿尔文磁冻结定理（理想 MHD 磁通守恒）',
        statement: '当磁雷诺数 $R_m = vL/\\eta \\gg 1$ 时（理想导电近似 $\\vec{E} + \\vec{v}\\times\\vec{B}=0$），穿过任意随流体一起运动的闭合回路的磁通量 $\\Phi_B = \\iint \\vec{B}\\cdot d\\vec{S}$ 随时间严格守恒。',
        proofIdea: '对随流曲面磁通求物质导数 $\\frac{d\\Phi_B}{dt} = \\iint [\\frac{\\partial \\vec{B}}{\\partial t} - \\nabla\\times(\\vec{v}\\times\\vec{B})]\\cdot d\\vec{S}$，代入理想磁感应方程立刻为零。'
      },
      {
        name: '磁流体阿尔文横波与托卡马克扭曲不稳定性判据',
        statement: '沿均匀背景磁场 $\\vec{B}_0$ 传播的不可压缩小扰动满足无色散波动方程，波速 $v_A = B_0/\\sqrt{\\mu_0\\rho}$ 恰好类比张力为 $B_0^2/\\mu_0$ 的弹性弦波；在环形磁约束装置中，磁力线须呈螺旋缠绕且满足克鲁斯卡尔-沙弗拉诺夫判据 $q>1$ 方可抑制宏观扭曲失稳。',
        proofIdea: '线性化理想 MHD 动量与磁感应方程，消去速度扰动即得 $\\partial_t^2\\delta\\vec{B} = v_A^2(\\hat{b}_0\\cdot\\nabla)^2\\delta\\vec{B}$；若无极向磁场扭转，纯环向磁场梯度漂移将迅速撕裂等离子体约束。'
      }
    ],
    prerequisites: ['ast-fluid', 'em-maxwell', 'prt-nuclear'],
    nextTopics: [],
    historyIds: ['his-maxwell', 'his-faraday'],
    milestoneIds: ['his-maxwell', 'his-faraday'],
    caseIds: ['case-tokamak-fusion'],
    labId: 'mhd_alfven_mirror',
    mapPos: { x: 920, y: 584 },
    researchPrompt: '请结合托卡马克磁约束平衡方程 $\\nabla P = \\vec{J}\\times\\vec{B}$ 与比压参数 $\\beta = 2\\mu_0 P/B^2$，剖析磁重联撕裂模（Tearing Mode）和边界局域模（ELM）如何威胁聚变堆持续运行，并讨论 AI 强化学习控制磁位形的最新进展。'
  },
  {
    id: 'ast-nonlinear',
    pillarId: 'astrophysics',
    level: 3,
    code: 'AST-05',
    title: '非线性波动、KdV 孤立子与图灵反应扩散自组织',
    subtitle: 'Nonlinear Waves, KdV Solitons & Turing Reaction-Diffusion Patterns',
    tagline: '非线性陡化与色散展宽精妙相抵催生不朽孤波，而失衡扩散竟然从均匀热寂中自发雕琢生命斑图',
    formulaLatex: '\\frac{\\partial u}{\\partial t} + 6 u\\frac{\\partial u}{\\partial x} + \\frac{\\partial^3 u}{\\partial x^3} = 0, \\qquad \\frac{\\partial u}{\\partial t} = f(u,v) + D_u\\nabla^2 u',
    keyEquations: [
      { label: 'KdV 方程精确单孤立子行波解（幅高则速快且窄）', latex: 'u(x,t) = \\frac{c}{2}\\,\\operatorname{sech}^2\\!\\left[\\frac{\\sqrt{c}}{2}(x - ct - x_0)\\right]' },
      { label: '反应扩散双组分图灵系统（激活剂 $u$ 与抑制剂 $v$）', latex: '\\frac{\\partial u}{\\partial t} = f(u,v) + D_u\\nabla^2 u, \\qquad \\frac{\\partial v}{\\partial t} = g(u,v) + D_v\\nabla^2 v \\quad (D_v \\gg D_u)' },
      { label: '图灵扩散驱动失稳特征波长条件', latex: 'D_v f_u + D_u g_v > 2\\sqrt{D_u D_v (f_u g_v - f_v g_u)} > 0, \\qquad k_c^2 = \\frac{D_v f_u + D_u g_v}{2 D_u D_v}' }
    ],
    intuition: '在线性波动世界里，不同频率波速不同（色散），一团水波跑不了多远就会摊平消散；而在纯非线性世界里，波峰跑得比波谷快，波前很快就会陡化倾覆破碎。1834 年苏格兰工程师拉塞尔骑马追逐运河里一只奇异的孤立水包跑了两英里，惊讶地发现它既不散开也不翻倒——原来在浅水与光纤中，非线性陡化与色散展宽竟然达成了毫厘不差的动态平衡，诞生了像弹性台球一样互相穿透后毫发无损、只留下一段相移的「孤立子（Soliton）」！更颠覆热力学直觉的是艾伦·图灵 1952 年的发现：通常抹平一切起伏的分子扩散，一旦与“短程自激活 + 长程快扩散抑制”的化学反应耦合（$D_v \\gg D_u$），反而会主动打破空间均匀对称，自发涌现出斑马条纹、豹纹斑点与生物形态发生秩序！',
    theoremSkeleton: [
      {
        name: 'KdV 孤立子弹性碰撞与反散射变换（IST）可积性',
        statement: 'KdV 方程拥有无穷多个守恒律；高而快的孤立子追上并穿过矮而慢的孤立子后，两者振幅、宽度与速度完全复原，仅留下特征位置相移 $\\Delta x$，展现类似粒子的拓扑稳定性。',
        proofIdea: '将 $u(x,t)$ 视为一维薛定谔算符 $-\\partial_x^2 - u(x,t)$ 的势阱（拉克斯对 Lax Pair），证明其离散束缚态本征值不随时间 $t$ 演化，直接一一对应最终分离出的各孤立子速度与振幅。'
      },
      {
        name: '图灵扩散驱动对称破缺失稳定理',
        statement: '一个在无扩散均匀态下严格稳定的双组分反应系统（$\\operatorname{Tr} J < 0, \\det J > 0$），在引入不平等扩散系数 $D_v \\gg D_u$ 后，可在有限波数窗口 $k_1 < k < k_2$ 内出现正增长率，自发形成周期空间驻波斑图。',
        proofIdea: '对均匀稳态施加 $\\propto e^{\\lambda t + i\\vec{k}\\cdot\\vec{r}}$ 平面波微扰，分析色散特征矩阵 $J - k^2\\operatorname{diag}(D_u, D_v)$ 的行列式 $h(k^2)$，当 $D_v f_u + D_u g_v > 2\\sqrt{D_u D_v\\det J}$ 时 $h(k^2)<0$ 导致失稳。'
      }
    ],
    prerequisites: ['ast-fluid', 'mec-chaos', 'thm-noneq'],
    nextTopics: [],
    historyIds: ['his-boltzmann'],
    milestoneIds: ['his-boltzmann'],
    caseIds: ['case-wing-fluid'],
    labId: 'soliton_turing',
    mapPos: { x: 1155, y: 584 },
    researchPrompt: '请比较浅水波 KdV 孤立子与跨洋海底光纤通信中的非线性薛定谔方程（NLS）光孤子（克尔自相位调制抵消群速度色散）的数学共性，并说明图灵反应扩散机制如何跨界应用于化学 BZ 振荡反应、生态植被斑图与胚胎指骨发育建模。'
  }
];
