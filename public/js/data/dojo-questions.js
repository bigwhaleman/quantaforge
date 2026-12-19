// 格物天枢 · QuantaForge — 推演道场物理题库
// 严格遵循 V2.0 全局字典：40 个物理专题 × 4 题 = 160 题，0 孤儿题，覆盖四大题型

export const QUESTION_TYPES = {
  intuition: '物理直觉',
  derivation: '定量推导',
  modeling: '建模估算',
  pitfall: '概念陷阱'
};

export const QUESTIONS = [
  // ==================== 1. mec-newton (mechanics, level 1) ====================
  {
    id: 'q-mec-newton-1',
    topicId: 'mec-newton',
    pillarId: 'mechanics',
    level: 1,
    type: 'intuition',
    stem: '花样滑冰运动员在光滑冰面上原地旋转时，将张开的双臂迅速收拢到胸前，其转速显著加快。从守恒律视角看，这一现象最直接的物理原因是？',
    options: [
      '合外力矩为零导致角动量 $L = I\\omega$ 守恒，转动惯量 $I$ 减小迫使角速度 $\\omega$ 增大',
      '机械能严格守恒，双臂收拢使势能转化为转动动能',
      '冰面静摩擦力提供了额外的正向驱动力矩',
      '质量分布向转轴集中导致向心力自动消失'
    ],
    answer: 0,
    hint: '考虑绕竖直转轴的外力矩是否为零，以及收拢手臂过程中肌肉是否做功。',
    explanation: '忽略冰面摩擦与空气阻力，人体绕竖直转轴所受合外力矩为零，故角动量 $L = I\\omega$ 守恒。收臂使质量向转轴集中、$I$ 减小，因而 $\\omega = L/I$ 增大。注意转动动能 $E_k = L^2/(2I)$ 反而增大，增量来自运动员手臂克服惯性离心力所做的内力功。',
    formulaLatex: 'L = I\\omega = \\text{const}, \\quad E_k = \\frac{L^2}{2I}'
  },
  {
    id: 'q-mec-newton-2',
    topicId: 'mec-newton',
    pillarId: 'mechanics',
    level: 1,
    type: 'derivation',
    stem: '质量为 $m$ 的小球以初速度 $v_0$ 与静止的质量为 $3m$ 的大球发生一维完全弹性正碰，碰后小球的速度 $v_1$ 为？',
    options: [
      '$v_1 = \\frac{1}{2}v_0$',
      '$v_1 = -\\frac{1}{2}v_0$',
      '$v_1 = -\\frac{1}{4}v_0$',
      '$v_1 = 0$'
    ],
    answer: 1,
    hint: '联立动量守恒与弹性碰撞的相对速度反向关系 $v_2 - v_1 = v_0$。',
    explanation: '由一维弹性正碰公式 $v_1 = \\frac{m_1 - m_2}{m_1 + m_2}v_0$，代入 $m_1 = m, m_2 = 3m$，得 $v_1 = \\frac{m - 3m}{m + 3m}v_0 = -\\frac{1}{2}v_0$，负号表示小球反向弹回，大球获得速度 $v_2 = \\frac{2m}{4m}v_0 = \\frac{1}{2}v_0$。',
    formulaLatex: 'v_1 = \\frac{m_1 - m_2}{m_1 + m_2}v_0 = -\\frac{1}{2}v_0'
  },
  {
    id: 'q-mec-newton-3',
    topicId: 'mec-newton',
    pillarId: 'mechanics',
    level: 1,
    type: 'modeling',
    stem: '在无外力的深空环境中，一枚火箭以恒定相对排气速度 $u = 3\\,\\text{km/s}$ 喷气加速。若要使其速度增量达到 $\\Delta v = 3\\,\\text{km/s}$，由齐奥尔科夫斯基火箭方程可知，初始质量与末质量之比 $m_0/m_f$ 约为？',
    options: [
      '$1.5$',
      '$2.0$',
      '$e \\approx 2.72$',
      '$e^2 \\approx 7.39$'
    ],
    answer: 2,
    hint: '火箭方程给出速度增量与质量比的自然对数成正比。',
    explanation: '齐奥尔科夫斯基火箭方程为 $\\Delta v = u \\ln(m_0/m_f)$。当 $\\Delta v = u$ 时，$\\ln(m_0/m_f) = 1$，故 $m_0/m_f = e \\approx 2.718$，意味着超过 $63\\%$ 的初始质量必须是推进剂。',
    formulaLatex: '\\Delta v = u\\ln\\frac{m_0}{m_f} \\implies \\frac{m_0}{m_f} = e^{\\Delta v / u}'
  },
  {
    id: 'q-mec-newton-4',
    topicId: 'mec-newton',
    pillarId: 'mechanics',
    level: 1,
    type: 'pitfall',
    stem: '关于变质量系统（如持续向后喷气的火箭），某同学直接套用“牛顿第二定律”写作 $F_{\\text{ext}} = \\frac{d(mv)}{dt} = m\\frac{dv}{dt} + v\\frac{dm}{dt}$。该式在一般参考系下的致命漏洞是？',
    options: [
      '遗漏了重力加速度项 $mg$',
      '质量 $m$ 在经典力学中不能随时间求导',
      '公式仅适用于一维直线运动',
      '未包含排出质量带走的动量流，导致方程不满足伽利略变换不变性'
    ],
    answer: 3,
    hint: '尝试切换到一个匀速运动的惯性系，观察 $v\\,dm/dt$ 项如何变化。',
    explanation: '正确的变质量动力学方程为 $m\\frac{dv}{dt} = F_{\\text{ext}} + u_{\\text{rel}}\\frac{dm}{dt}$，其中 $u_{\\text{rel}} = v_{\\text{exhaust}} - v$ 是相对排气速度。错误公式暗中假设了排出物在观测系中速度为零，因此破坏了伽利略相对性原理。',
    formulaLatex: 'm\\frac{d\\mathbf{v}}{dt} = \\mathbf{F}_{\\text{ext}} + \\mathbf{u}_{\\text{rel}}\\frac{dm}{dt}'
  },

  // ==================== 2. mec-osc (mechanics, level 1) ====================
  {
    id: 'q-mec-osc-1',
    topicId: 'mec-osc',
    pillarId: 'mechanics',
    level: 1,
    type: 'intuition',
    stem: '两个完全相同的单摆由一根轻质弱弹簧水平耦合连接。当将其中一个摆拉开释放而另一个保持静止时，接下来会观察到能量在两摆之间周期性来回传递（拍频现象）。这本质上是？',
    options: [
      '同相与反相两个简正模以略微不同的频率线性叠加产生的干涉',
      '非线性混沌导致的随机能量转移',
      '弹簧阻尼耗散产生的暂态衰减',
      '单摆大角度效应引起的频率漂移'
    ],
    answer: 0,
    hint: '将初始状态分解为对称（同相）与反对称（反相）两种本征振动模式。',
    explanation: '双耦合振子有两个简正模：同相模（弹簧不伸缩，频率 $\\omega_1 = \\sqrt{g/l}$）和反相模（弹簧参与回复，频率 $\\omega_2 = \\sqrt{g/l + 2k/m}$）。单摆释放态是两者的等权叠加，频率差 $\\Delta\\omega = \\omega_2 - \\omega_1$ 决定了能量以拍频在两摆间周期交换。',
    formulaLatex: 'x_1(t) = A\\cos\\!\\left(\\frac{\\omega_2-\\omega_1}{2}t\\right)\\cos\\!\\left(\\frac{\\omega_1+\\omega_2}{2}t\\right)'
  },
  {
    id: 'q-mec-osc-2',
    topicId: 'mec-osc',
    pillarId: 'mechanics',
    level: 1,
    type: 'derivation',
    stem: '一阻尼简谐振子满足 $\\ddot{x} + 2\\beta\\dot{x} + \\omega_0^2 x = 0$。当阻尼系数 $\\beta$ 满足什么条件时，系统处于“临界阻尼”状态（最快回到平衡位置且不发生过冲振荡）？',
    options: [
      '$\\beta = 0$',
      '$\\beta = \\omega_0 / 2$',
      '$\\beta = \\omega_0$',
      '$\\beta = 2\\omega_0$'
    ],
    answer: 2,
    hint: '写出二阶常系数齐次微分方程的特征方程，令判别式等于零。',
    explanation: '特征方程为 $\\lambda^2 + 2\\beta\\lambda + \\omega_0^2 = 0$，其根为 $\\lambda = -\\beta \\pm \\sqrt{\\beta^2 - \\omega_0^2}$。当判别式 $\\beta^2 - \\omega_0^2 = 0$ 即 $\\beta = \\omega_0$ 时出现重根，系统处于临界阻尼，$x(t) = (C_1 + C_2 t)e^{-\\omega_0 t}$。',
    formulaLatex: '\\lambda = -\\beta \\pm \\sqrt{\\beta^2 - \\omega_0^2}, \\quad \\beta = \\omega_0'
  },
  {
    id: 'q-mec-osc-3',
    topicId: 'mec-osc',
    pillarId: 'mechanics',
    level: 1,
    type: 'modeling',
    stem: '设计高精度原子力显微镜（AFM）微悬臂梁时，若测得其共振峰的半高全宽（能量吸收曲线）为 $\\Delta\\omega = 10\\,\\text{rad/s}$，固有角频率为 $\\omega_0 = 10^5\\,\\text{rad/s}$，则该微悬臂的品质因数 $Q$ 约为？',
    options: [
      '$10^2$',
      '$10^3$',
      '$10^6$',
      '$10^4$'
    ],
    answer: 3,
    hint: '高 $Q$ 振子的品质因数等于共振频率与能量半高宽之比。',
    explanation: '品质因数定义为 $Q = \\omega_0 / (2\\beta) = \\omega_0 / \\Delta\\omega_{\\text{FWHM}}$。代入 $\\omega_0 = 10^5\\,\\text{rad/s}$ 与 $\\Delta\\omega = 10\\,\\text{rad/s}$，得 $Q = 10^5 / 10 = 10^4$，表明每个周期耗散的能量占比极低。',
    formulaLatex: 'Q = \\frac{\\omega_0}{\\Delta\\omega_{\\text{FWHM}}} = 10^4'
  },
  {
    id: 'q-mec-osc-4',
    topicId: 'mec-osc',
    pillarId: 'mechanics',
    level: 1,
    type: 'pitfall',
    stem: '受迫阻尼振子 $\\ddot{x} + 2\\beta\\dot{x} + \\omega_0^2 x = f_0\\cos(\\omega t)$（欠阻尼 $\\beta < \\omega_0/\\sqrt{2}$）在驱动频率 $\\omega$ 变化时，下列关于“位移共振”与“速度共振”的判断哪项正确？',
    options: [
      '位移振幅峰值出现在 $\\omega = \\omega_0$，速度振幅峰值出现在 $\\omega < \\omega_0$',
      '位移振幅峰值出现在 $\\omega_r = \\sqrt{\\omega_0^2 - 2\\beta^2} < \\omega_0$，而速度振幅（及平均吸收功率）峰值恰好在 $\\omega = \\omega_0$',
      '位移与速度的振幅峰值都在 $\\omega = \\sqrt{\\omega_0^2 - \\beta^2}$ 处重合',
      '只要存在阻尼，位移和速度都不会出现有限峰值'
    ],
    answer: 1,
    hint: '位移振幅分母是 $\\sqrt{(\\omega_0^2 - \\omega^2)^2 + 4\\beta^2\\omega^2}$，速度振幅分子还多乘了一个 $\\omega$。',
    explanation: '稳态位移振幅 $A(\\omega) = f_0 / \\sqrt{(\\omega_0^2 - \\omega^2)^2 + 4\\beta^2\\omega^2}$，求导得极值在 $\\omega_r = \\sqrt{\\omega_0^2 - 2\\beta^2}$；而速度振幅 $v_m(\\omega) = \\omega A(\\omega) = f_0 / \\sqrt{(\\omega_0^2/\\omega - \\omega)^2 + 4\\beta^2}$，严格在 $\\omega = \\omega_0$ 达到最大。',
    formulaLatex: '\\omega_{\\text{disp}} = \\sqrt{\\omega_0^2 - 2\\beta^2}, \\quad \\omega_{\\text{vel}} = \\omega_0'
  },

  // ==================== 3. mec-lagrange (mechanics, level 2) ====================
  {
    id: 'q-mec-lagrange-1',
    topicId: 'mec-lagrange',
    pillarId: 'mechanics',
    level: 2,
    type: 'intuition',
    stem: '诺特定理揭示了物理学中最深刻的联系之一。若一个孤立力学系统的拉格朗日量 $L(q, \\dot{q}, t)$ 不显含时间 $t$（即具有时间平移对称性），则必然对应的守恒量是？',
    options: [
      '总线性动量 $\\mathbf{P}$',
      '总角动量 $\\mathbf{L}$',
      '广义能量（哈密顿量）$H = \\sum_i \\dot{q}_i \\frac{\\partial L}{\\partial \\dot{q}_i} - L$',
      '拉格朗日量 $L$ 本身随时间恒定'
    ],
    answer: 2,
    hint: '空间平移对应动量守恒，空间旋转对应角动量守恒，时间平移对应什么？',
    explanation: '由欧拉-拉格朗日方程可得 $\\frac{d}{dt}\\left(\\sum_i \\dot{q}_i \\frac{\\partial L}{\\partial \\dot{q}_i} - L\\right) = -\\frac{\\partial L}{\\partial t}$。当 $\\frac{\\partial L}{\\partial t} = 0$ 时，哈密顿量 $H$ 守恒。注意拉格朗日量 $L = T - V$ 本身通常并不守恒。',
    formulaLatex: '\\frac{\\partial L}{\\partial t} = 0 \\implies \\frac{d}{dt}\\left(\\sum_i \\dot{q}_i \\frac{\\partial L}{\\partial \\dot{q}_i} - L\\right) = 0'
  },
  {
    id: 'q-mec-lagrange-2',
    topicId: 'mec-lagrange',
    pillarId: 'mechanics',
    level: 2,
    type: 'derivation',
    stem: '平面极坐标 $(r, \\theta)$ 下，质量为 $m$ 的质点在有心力势 $V(r)$ 中运动，拉格朗日量为 $L = \\frac{1}{2}m(\\dot{r}^2 + r^2\\dot{\\theta}^2) - V(r)$。由于 $\\theta$ 是循环坐标，与之共轭的守恒广义动量 $p_\\theta = \\frac{\\partial L}{\\partial \\dot{\\theta}}$ 等于？',
    options: [
      '$m r^2 \\dot{\\theta}$',
      '$m r \\dot{\\theta}$',
      '$\\frac{1}{2}m r^2 \\dot{\\theta}^2$',
      '$m \\dot{r}$'
    ],
    answer: 0,
    hint: '直接对 $\\dot{\\theta}$ 求偏导，它正是质点绕原点的角动量。',
    explanation: '因为 $\\frac{\\partial L}{\\partial \\theta} = 0$，欧拉-拉格朗日方程给出 $\\frac{d}{dt}\\left(\\frac{\\partial L}{\\partial \\dot{\\theta}}\\right) = 0$。计算得 $p_\\theta = \\frac{\\partial L}{\\partial \\dot{\\theta}} = mr^2\\dot{\\theta}$，即有心力场中的角动量守恒（开普勒第二定律的本质）。',
    formulaLatex: 'p_\\theta = \\frac{\\partial L}{\\partial \\dot{\\theta}} = mr^2\\dot{\\theta} = \\text{const}'
  },
  {
    id: 'q-mec-lagrange-3',
    topicId: 'mec-lagrange',
    pillarId: 'mechanics',
    level: 2,
    type: 'modeling',
    stem: '在竖直均匀重力场中，质点从静止出发沿无摩擦轨道滑向较低且水平错开的另一点，耗时最短的“最速降线”泛函为 $T[y] = \\int \\frac{\\sqrt{1+y\'^2}}{\\sqrt{2gy}}\\,dx$。变分法求出的最优轨道曲线是？',
    options: [
      '连接两点的倾斜直线',
      '圆心在起点水平线上的圆弧',
      '顶点在终点的抛物线',
      '摆线（旋轮线，Cycloid）'
    ],
    answer: 3,
    hint: '被积函数不显含 $x$，利用贝尔特拉米恒等式可得 $y(1+y\'^2) = \\text{const}$。',
    explanation: '由贝尔特拉米恒等式 $f - y\'\\frac{\\partial f}{\\partial y\'} = C$，化简得 $y(1 + y\'^2) = 2R$。其参数解为 $x = R(\\theta - \\sin\\theta),\\; y = R(1 - \\cos\\theta)$，即倒置摆线。这与费马原理中折射率 $n \\propto y^{-1/2}$ 的光线路径完全同构。',
    formulaLatex: 'y(1 + y\'^2) = 2R \\implies x = R(\\theta - \\sin\\theta),\\; y = R(1 - \\cos\\theta)'
  },
  {
    id: 'q-mec-lagrange-4',
    topicId: 'mec-lagrange',
    pillarId: 'mechanics',
    level: 2,
    type: 'pitfall',
    stem: '关于“哈密顿量 $H$ 是否一定等于机械能 $E = T + V$”以及“作用量 $S$ 是否总是取极小值”，下列哪项辨析最准确？',
    options: [
      '在任何力学系统中，$H$ 恒等于 $T+V$，且真实路径必使 $S$ 取严格极小值',
      '当约束方程显含时间（如匀角速旋转的细管约束）时，$H$ 可能不等于 $T+V$；且哈密顿原理严格来说是“平稳作用量原理”$\\delta S = 0$，长路径下 $S$ 可以是鞍点',
      '只要拉格朗日量不含时间，$H$ 就一定不等于 $T+V$',
      '哈密顿原理仅对保守力有效，对电磁洛伦兹力完全失效'
    ],
    answer: 1,
    hint: '检查动能 $T$ 是否是广义速度的纯二次齐次函数，并回想共轭点后的变分二阶导。',
    explanation: '仅当坐标变换与约束不含时间、使 $T$ 为 $\\dot{q}$ 的纯二次齐次函数且势能不含速度时，才有 $H = T + V$。旋转细管上的珠子 $H = T + V - \\frac{1}{2}m\\omega^2 r^2$（雅可比积分）。此外 $\\delta S = 0$ 仅要求一阶变分为零（平稳值），并非总是全局最小。',
    formulaLatex: '\\delta S = \\delta \\int_{t_1}^{t_2} L(q, \\dot{q}, t)\\,dt = 0'
  },

  // ==================== 4. mec-chaos (mechanics, level 3) ====================
  {
    id: 'q-mec-chaos-1',
    topicId: 'mec-chaos',
    pillarId: 'mechanics',
    level: 3,
    type: 'intuition',
    stem: '根据哈密顿力学中的刘维尔定理（Liouville\'s theorem），保守哈密顿系统的系综在 $2N$ 维相空间中随时间演化时，其相体积具有什么几何特性？',
    options: [
      '相空间体积严格守恒（不可压缩流），因此保守哈密顿系统不可能存在“奇异吸引子”',
      '相空间体积随时间指数收缩，最终坍缩到低维吸引子上',
      '相空间体积必然因混沌而指数膨胀',
      '相空间形状与体积均保持刚性不变'
    ],
    answer: 0,
    hint: '计算相流速度场 $(\\dot{q}, \\dot{p})$ 的散度 $\\frac{\\partial \\dot{q}}{\\partial q} + \\frac{\\partial \\dot{p}}{\\partial p}$。',
    explanation: '由哈密顿正则方程 $\\dot{q}_i = \\frac{\\partial H}{\\partial p_i},\\; \\dot{p}_i = -\\frac{\\partial H}{\\partial q_i}$，相流散度 $\\nabla\\cdot\\mathbf{v} = \\sum_i(\\frac{\\partial^2 H}{\\partial q_i\\partial p_i} - \\frac{\\partial^2 H}{\\partial p_i\\partial q_i}) = 0$。相体积虽会剧烈拉伸折叠（混合），但总测度不变，而吸引子要求相体积收缩（耗散系统）。',
    formulaLatex: '\\frac{d\\rho}{dt} = \\frac{\\partial \\rho}{\\partial t} + \\{\\rho, H\\} = 0'
  },
  {
    id: 'q-mec-chaos-2',
    topicId: 'mec-chaos',
    pillarId: 'mechanics',
    level: 3,
    type: 'derivation',
    stem: '对于任意两个相空间函数 $f(q,p)$ 与 $g(q,p)$，泊松括号定义为 $\\{f, g\\} = \\sum_i \\left(\\frac{\\partial f}{\\partial q_i}\\frac{\\partial g}{\\partial p_i} - \\frac{\\partial f}{\\partial p_i}\\frac{\\partial g}{\\partial q_i}\\right)$。三维角动量分量 $L_x = yp_z - zp_y$ 与 $L_y = zp_x - xp_z$ 的泊松括号 $\\{L_x, L_y\\}$ 等于？',
    options: [
      '$0$',
      '$-L_z$',
      '$L_z$',
      '$i\\hbar L_z$'
    ],
    answer: 2,
    hint: '利用基本正则泊松括号 $\\{q_i, p_j\\} = \\delta_{ij}$，或回忆经典泊松括号与量子对易子的对应关系。',
    explanation: '展开 $\\{yp_z - zp_y, zp_x - xp_z\\}$，非零交叉项来自 $\\{p_z, z\\} = -1$ 和 $\\{z, p_z\\} = 1$：$-y p_x + x p_y = L_z$。这一经典李代数结构在狄拉克量子化规则 $\\{\\cdot,\\cdot\\} \\to \\frac{1}{i\\hbar}[\\cdot,\\cdot]$ 下直接变为 $[\\hat{L}_x, \\hat{L}_y] = i\\hbar\\hat{L}_z$。',
    formulaLatex: '\\{L_x, L_y\\} = L_z'
  },
  {
    id: 'q-mec-chaos-3',
    topicId: 'mec-chaos',
    pillarId: 'mechanics',
    level: 3,
    type: 'modeling',
    stem: '在限制性三体问题（如太阳-地球-韦伯望远镜）中，共有 5 个拉格朗日平动点 $L_1\\text{--}L_5$。若某深空探测器希望在几乎不消耗燃料的情况下长期自然停泊（线性稳定），且主星与次星质量比满足 $M_1/M_2 > 24.96$，应选择哪两个点？',
    options: [
      '$L_1$ 与 $L_2$',
      '$L_2$ 与 $L_3$',
      '$L_1$ 与 $L_3$',
      '$L_4$ 与 $L_5$'
    ],
    answer: 3,
    hint: '共线点均为鞍点不稳定，而等边三角形点在科里奥利力作用下可实现线性稳定。',
    explanation: '三个共线点 $L_1, L_2, L_3$ 均为不稳定的鞍点（韦伯望远镜在 $L_2$ 需定期轨道维持）；而构成等边三角形的 $L_4, L_5$ 点在质量比 $\\mu = M_2/(M_1+M_2) < 0.03852$（即 $M_1/M_2 > 24.96$）时因旋转参考系中的科里奥利力而线性稳定（如木星特洛伊小行星群）。',
    formulaLatex: '\\mu = \\frac{M_2}{M_1 + M_2} < \\frac{1 - \\sqrt{23/27}}{2} \\approx 0.03852'
  },
  {
    id: 'q-mec-chaos-4',
    topicId: 'mec-chaos',
    pillarId: 'mechanics',
    level: 3,
    type: 'pitfall',
    stem: '关于确定性混沌（如大摆幅双摆或三体问题）与随机噪声的关系，下列说法哪项是正确的物理认知？',
    options: [
      '混沌意味着系统底层不再服从确定性微分方程，而是受量子随机性主导',
      '混沌系统的演化方程完全确定，但因存在正的最大李雅普诺夫指数 $\\lambda_{\\max} > 0$，微小的初值误差会以 $e^{\\lambda_{\\max} t}$ 指数放大，导致长期不可预测',
      '只要把计算机浮点精度提高 10 倍，就可以把混沌系统的可预测时间窗口延长 10 倍',
      '自由度越少的线性系统越容易产生混沌'
    ],
    answer: 1,
    hint: '误差按 $\\delta(t) \\approx \\delta_0 e^{\\lambda t}$ 增长时，预测时间 $t_{\\text{pred}}$ 与初值精度 $\\delta_0$ 是什么函数关系？',
    explanation: '确定性混沌的核心是正的李雅普诺夫指数 $\\lambda_{\\max} > 0$，可预测时间 $t_{\\text{pred}} \\sim \\frac{1}{\\lambda_{\\max}}\\ln(\\Delta/\\delta_0)$ 仅随初值精度对数增长，而非线性增长。线性系统满足叠加原理，永远不会产生混沌。',
    formulaLatex: '|\\delta\\mathbf{x}(t)| \\approx |\\delta\\mathbf{x}(0)| e^{\\lambda_{\\max} t}, \\quad \\lambda_{\\max} > 0'
  },

  // ==================== 5. em-fields (electromagnetism, level 1) ====================
  {
    id: 'q-em-fields-1',
    topicId: 'em-fields',
    pillarId: 'electromagnetism',
    level: 1,
    type: 'intuition',
    stem: '将一中性实心导体放入外静电场中达到静电平衡后，关于导体内部电场与表面电荷分布，下列哪项陈述完全正确？',
    options: [
      '导体内部净电场严格为零，整个导体为等势体，净电荷仅分布在外表面且曲率越大处面电荷密度通常越大',
      '导体内部电场与外电场大小相等方向相同',
      '导体内部电势必须恒等于零',
      '净电荷均匀分布在整个导体体积内部'
    ],
    answer: 0,
    hint: '如果导体内部存在非零电场，自由电子会怎样运动？',
    explanation: '静电平衡要求导体内自由电荷无宏观定向移动，故内部 $\\mathbf{E} = \\mathbf{0}$，由 $\\nabla\\cdot\\mathbf{E} = \\rho/\\varepsilon_0$ 知内部体电荷密度 $\\rho = 0$，净电荷只能位于表面。导体是等势体（电势为常数，但不必为零），尖端曲率大处电场强、电荷更密集。',
    formulaLatex: '\\mathbf{E}_{\\text{in}} = \\mathbf{0}, \\quad E_{\\text{surf}} = \\frac{\\sigma}{\\varepsilon_0}'
  },
  {
    id: 'q-em-fields-2',
    topicId: 'em-fields',
    pillarId: 'electromagnetism',
    level: 1,
    type: 'derivation',
    stem: '一半径为 $R$ 的均匀带电绝缘实心球，总电荷量为 $Q$。利用高斯定律求球内距球心 $r$（$r < R$）处的电场强度大小 $E(r)$ 为？',
    options: [
      '$\\frac{Q}{4\\pi\\varepsilon_0 r^2}$',
      '$\\frac{Q}{4\\pi\\varepsilon_0 R^2}$',
      '$\\frac{Qr}{4\\pi\\varepsilon_0 R^3}$',
      '$0$'
    ],
    answer: 2,
    hint: '取半径为 $r$ 的同心高斯球面，先计算其内部包围的电荷量 $Q_{\\text{enc}}$。',
    explanation: '球内包围的电荷量按体积比缩放：$Q_{\\text{enc}} = Q(r/R)^3$。由高斯定律 $E(r) \\cdot 4\\pi r^2 = Q_{\\text{enc}}/\\varepsilon_0$，化简即得 $E(r) = \\frac{Qr}{4\\pi\\varepsilon_0 R^3}$，在球内随 $r$ 线性增大。',
    formulaLatex: 'E(r) = \\frac{Q r}{4\\pi\\varepsilon_0 R^3} \\quad (r < R)'
  },
  {
    id: 'q-em-fields-3',
    topicId: 'em-fields',
    pillarId: 'electromagnetism',
    level: 1,
    type: 'modeling',
    stem: '在远场区域（$r \\gg d$），一个电偶极矩为 $\\mathbf{p}$ 的电中性分子（净电荷为零）产生的静电场强大小 $E(r)$ 随距离 $r$ 按何种幂律衰减？',
    options: [
      '$E \\propto 1/r$',
      '$E \\propto 1/r^2$',
      '$E \\propto 1/r^4$',
      '$E \\propto 1/r^3$'
    ],
    answer: 3,
    hint: '电偶极子电势 $\\varphi \\propto \\frac{\\mathbf{p}\\cdot\\hat{\\mathbf{r}}}{r^2}$，而电场是电势的负梯度。',
    explanation: '多极展开中单极项（总电荷 $Q=0$）消失，主导项为偶极电势 $\\varphi(\\mathbf{r}) = \\frac{\\mathbf{p}\\cdot\\hat{\\mathbf{r}}}{4\\pi\\varepsilon_0 r^2}$。对其取负梯度 $\\mathbf{E} = -\\nabla\\varphi$，径向求导使幂次增加 1，故静电场强按 $1/r^3$ 衰减。',
    formulaLatex: '\\varphi(\\mathbf{r}) = \\frac{\\mathbf{p}\\cdot\\hat{\\mathbf{r}}}{4\\pi\\varepsilon_0 r^2} \\implies |\\mathbf{E}| \\propto \\frac{1}{r^3}'
  },
  {
    id: 'q-em-fields-4',
    topicId: 'em-fields',
    pillarId: 'electromagnetism',
    level: 1,
    type: 'pitfall',
    stem: '根据恩肖定理（Earnshaw\'s theorem），仅用静电场能否在无电荷的自由空间中构建一个对带电粒子三维稳定束缚的势阱？',
    options: [
      '可以，只要在六个方向对称放置六个同号点电荷即可在中心形成严格极小值',
      '不可以，因为在无电荷区电势满足拉普拉斯方程 $\\nabla^2\\varphi = 0$，调和函数在区域内部不存在局部极小值或极大值',
      '可以，但只对负电荷有效，对正电荷无效',
      '不可以，因为静电场不满足能量守恒'
    ],
    answer: 1,
    hint: '若某点为三维势能极小点，则三个方向的二阶偏导必须同时大于零，这与 $\\nabla^2\\varphi = 0$ 是否冲突？',
    explanation: '稳定平衡要求势能 $U = q\\varphi$ 在三个正交方向同时有 $\\partial^2\\varphi/\\partial x^2, \\partial^2\\varphi/\\partial y^2, \\partial^2\\varphi/\\partial z^2$ 同号（均正或均负），这与无源区拉普拉斯方程 $\\nabla^2\\varphi = 0$ 矛盾！因此实际离子阱（如保罗阱、潘宁阱）必须引入交变电场或磁场。',
    formulaLatex: '\\nabla^2 \\varphi = \\frac{\\partial^2\\varphi}{\\partial x^2} + \\frac{\\partial^2\\varphi}{\\partial y^2} + \\frac{\\partial^2\\varphi}{\\partial z^2} = 0'
  },

  // ==================== 6. em-maxwell (electromagnetism, level 2) ====================
  {
    id: 'q-em-maxwell-1',
    topicId: 'em-maxwell',
    pillarId: 'electromagnetism',
    level: 2,
    type: 'intuition',
    stem: '麦克斯韦在安培环路定律中引入“位移电流”项 $\\mu_0\\varepsilon_0\\frac{\\partial \\mathbf{E}}{\\partial t}$，这一修改最直接的理论动机与最深远的物理后果分别是？',
    options: [
      '动机是使方程与电荷守恒连续性方程自洽；后果是预言了以光速 $c = 1/\\sqrt{\\mu_0\\varepsilon_0}$ 传播的电磁波',
      '动机是解释超导迈斯纳效应；后果是预言了磁单极子',
      '动机是消除静电场中的奇点；后果是推导出欧姆定律',
      '动机是修正法拉第定律的负号；后果是预言了纵波形式的光'
    ],
    answer: 0,
    hint: '对原安培定律 $\\nabla\\times\\mathbf{B} = \\mu_0\\mathbf{J}$ 两边取散度，看看在非稳恒电流下会出现什么矛盾。',
    explanation: '因为 $\\nabla\\cdot(\\nabla\\times\\mathbf{B}) \\equiv 0$，若无位移电流项则迫使 $\\nabla\\cdot\\mathbf{J} = 0$，违背电荷守恒 $\\nabla\\cdot\\mathbf{J} + \\partial\\rho/\\partial t = 0$。加入位移电流后，变化的 $\\mathbf{E}$ 与变化的 $\\mathbf{B}$ 相互激发，在真空中导出波速为 $c = 1/\\sqrt{\\mu_0\\varepsilon_0}$ 的横电磁波。',
    formulaLatex: '\\nabla\\times\\mathbf{B} = \\mu_0\\mathbf{J} + \\mu_0\\varepsilon_0\\frac{\\partial \\mathbf{E}}{\\partial t}, \\quad c = \\frac{1}{\\sqrt{\\mu_0\\varepsilon_0}}'
  },
  {
    id: 'q-em-maxwell-2',
    topicId: 'em-maxwell',
    pillarId: 'electromagnetism',
    level: 2,
    type: 'derivation',
    stem: '一列沿 $+z$ 方向传播的真空平面单色电磁波，其电场为 $\\mathbf{E} = E_0\\cos(kz - \\omega t)\\hat{\\mathbf{x}}$（其中 $\\omega/k = c$）。由法拉第定律 $\\nabla\\times\\mathbf{E} = -\\frac{\\partial \\mathbf{B}}{\\partial t}$ 可推得其伴随磁场 $\\mathbf{B}$ 为？',
    options: [
      '$\\mathbf{B} = \\frac{E_0}{c}\\cos(kz - \\omega t)\\hat{\\mathbf{x}}$',
      '$\\mathbf{B} = -\\frac{E_0}{c}\\cos(kz - \\omega t)\\hat{\\mathbf{y}}$',
      '$\\mathbf{B} = \\frac{E_0}{c}\\cos(kz - \\omega t)\\hat{\\mathbf{y}}$',
      '$\\mathbf{B} = \\frac{E_0}{c}\\sin(kz - \\omega t)\\hat{\\mathbf{z}}$'
    ],
    answer: 2,
    hint: '真空平面电磁波中 $\\mathbf{E}, \\mathbf{B}, \\mathbf{k}$ 构成右手正交系，且 $B = E/c$、同相位。',
    explanation: '计算旋度：$\\nabla\\times\\mathbf{E} = \\frac{\\partial E_x}{\\partial z}\\hat{\\mathbf{y}} = -kE_0\\sin(kz - \\omega t)\\hat{\\mathbf{y}} = -\\frac{\\partial \\mathbf{B}}{\\partial t}$。对时间积分并利用 $k/\\omega = 1/c$，得 $\\mathbf{B} = \\frac{E_0}{c}\\cos(kz - \\omega t)\\hat{\\mathbf{y}}$，满足 $\\mathbf{E}\\times\\mathbf{B}$ 指向 $+\\hat{\\mathbf{z}}$。',
    formulaLatex: '\\mathbf{B} = \\frac{1}{c}\\hat{\\mathbf{k}}\\times\\mathbf{E}, \\quad \\mathbf{S} = \\frac{1}{\\mu_0}\\mathbf{E}\\times\\mathbf{B}'
  },
  {
    id: 'q-em-maxwell-3',
    topicId: 'em-maxwell',
    pillarId: 'electromagnetism',
    level: 2,
    type: 'modeling',
    stem: '根据拉莫尔辐射公式，一个以加速度 $a$ 运动的非相对论点电荷 $q$ 辐射电磁波的总功率 $P = \\frac{q^2 a^2}{6\\pi\\varepsilon_0 c^3}$。若将简谐振荡偶极天线的驱动频率 $\\omega$ 提高为原来的 2 倍（保持电荷振幅 $x_0$ 不变），辐射功率变为原来的多少倍？',
    options: [
      '$2$ 倍',
      '$4$ 倍',
      '$8$ 倍',
      '$16$ 倍'
    ],
    answer: 3,
    hint: '简谐振动的加速度峰值 $a_0 = \\omega^2 x_0$，再看功率与 $a^2$ 的关系。',
    explanation: '简谐振荡偶极子的加速度 $a(t) = -\\omega^2 x_0\\cos(\\omega t)$，故 $a^2 \\propto \\omega^4$，平均辐射功率 $P \\propto \\omega^4$。频率翻倍时辐射功率增大为 $2^4 = 16$ 倍（这同样是天空呈蓝色的瑞利散射 $\\propto \\omega^4$ 的物理根源）。',
    formulaLatex: '\\langle P \\rangle = \\frac{q^2 x_0^2 \\omega^4}{12\\pi\\varepsilon_0 c^3} \\propto \\omega^4'
  },
  {
    id: 'q-em-maxwell-4',
    topicId: 'em-maxwell',
    pillarId: 'electromagnetism',
    level: 2,
    type: 'pitfall',
    stem: '某同学认为：“只要空间中存在静电场 $\\mathbf{E}$ 和静磁场 $\\mathbf{B}$，既然场都不随时间变化，坡印廷矢量 $\\mathbf{S} = \\frac{1}{\\mu_0}\\mathbf{E}\\times\\mathbf{B}$ 就必定为零。” 这一想法为何错误？',
    options: [
      '因为静电场和静磁场无法同时存在于同一空间',
      '静态正交电磁场可以具有非零的坡印廷矢量 $\\mathbf{S} \\neq \\mathbf{0}$（例如载流导线外部，电磁能正是经由导线外空间流入导体内部转化为焦耳热）',
      '坡印廷矢量只适用于高频交流电，不适用于直流电',
      '静磁场与静电场始终相互平行，故叉积必为零'
    ],
    answer: 1,
    hint: '思考一根通有恒定直流电的圆柱电阻导线：表面有轴向 $\\mathbf{E}$ 和环向 $\\mathbf{B}$，它们的叉积指向哪里？',
    explanation: '在稳恒载流直导线表面，轴向电场 $\\mathbf{E}$ 与环向磁场 $\\mathbf{B}$ 正交，坡印廷矢量 $\\mathbf{S} = \\frac{1}{\\mu_0}\\mathbf{E}\\times\\mathbf{B}$ 径向指向导线内部，总通量恰好等于焦耳热功率 $I^2 R$。静态场中只要 $\\nabla\\cdot\\mathbf{S} = -\\mathbf{J}\\cdot\\mathbf{E}$，完全可以存在稳恒能流甚至电磁角动量。',
    formulaLatex: '\\nabla\\cdot\\mathbf{S} + \\frac{\\partial u_{\\text{em}}}{\\partial t} = -\\mathbf{J}\\cdot\\mathbf{E}'
  },

  // ==================== 7. em-optics (electromagnetism, level 2) ====================
  {
    id: 'q-em-optics-1',
    topicId: 'em-optics',
    pillarId: 'electromagnetism',
    level: 2,
    type: 'intuition',
    stem: '在迈克尔逊干涉仪中，若将其中一条干涉臂的平面反射镜沿光轴缓慢移动 $\\Delta L = \\lambda / 2$ 的距离，探测器中心观察到的干涉条纹会移动多少个完整周期？',
    options: [
      '恰好 $1$ 个完整条纹周期',
      '$1/2$ 个条纹周期',
      '$2$ 个完整条纹周期',
      '$1/4$ 个条纹周期'
    ],
    answer: 0,
    hint: '光束在反射镜处往返两次，光程差变化量是反射镜位移的 2 倍。',
    explanation: '光线往返经过移动臂，反射镜移动 $\\Delta L$ 导致光程差改变 $\\Delta\\Lambda = 2\\Delta L$。当 $\\Delta L = \\lambda/2$ 时，$\\Delta\\Lambda = \\lambda$，相位差改变 $2\\pi$，条纹恰好移动 1 个完整周期。LIGO 正是利用这一超高相位灵敏度探测引力波。',
    formulaLatex: '\\Delta \\phi = \\frac{2\\pi}{\\lambda}(2\\Delta L) = 2\\pi \\iff \\Delta L = \\frac{\\lambda}{2}'
  },
  {
    id: 'q-em-optics-2',
    topicId: 'em-optics',
    pillarId: 'electromagnetism',
    level: 2,
    type: 'derivation',
    stem: '波长为 $\\lambda$ 的单色平行光垂直入射到宽度为 $a$ 的单缝，在远场（夫琅禾费衍射）屏上，第一级暗纹对应的衍射角 $\\theta$ 满足？',
    options: [
      '$a\\sin\\theta = \\lambda / 2$',
      '$a\\sin\\theta = 3\\lambda / 2$',
      '$a\\sin\\theta = \\lambda$',
      '$a\\cos\\theta = \\lambda$'
    ],
    answer: 2,
    hint: '将单缝等分为上下两半，当上半缝与下半缝对应子波的光程差为 $\\lambda/2$ 时完全相消。',
    explanation: '单缝夫琅禾费衍射光强分布为 $I(\\theta) = I_0\\left(\\frac{\\sin\\beta}{\\beta}\\right)^2$，其中 $\\beta = \\frac{\\pi a\\sin\\theta}{\\lambda}$。暗纹条件为 $\\beta = m\\pi\\,(m=\\pm 1, \\pm 2, \\dots)$，故第一级暗纹满足 $a\\sin\\theta = \\lambda$。',
    formulaLatex: 'I(\\theta) = I_0\\left(\\frac{\\sin\\beta}{\\beta}\\right)^2, \\quad a\\sin\\theta = m\\lambda'
  },
  {
    id: 'q-em-optics-3',
    topicId: 'em-optics',
    pillarId: 'electromagnetism',
    level: 2,
    type: 'modeling',
    stem: '口径为 $D = 2.4\\,\\text{m}$ 的哈勃空间望远镜在可见光波长 $\\lambda \\approx 500\\,\\text{nm}$ 下工作，由瑞利判据估算其衍射极限角分辨率 $\\theta_{\\min} = 1.22\\lambda/D$ 约为？',
    options: [
      '$2.5 \\times 10^{-4}\\,\\text{rad}$',
      '$2.5 \\times 10^{-5}\\,\\text{rad}$',
      '$2.5 \\times 10^{-9}\\,\\text{rad}$',
      '$2.5 \\times 10^{-7}\\,\\text{rad}$（约 $0.05$ 角秒）'
    ],
    answer: 3,
    hint: '直接代入 $1.22 \\times 5 \\times 10^{-7} / 2.4$ 进行数量级估算。',
    explanation: '$\\theta_{\\min} = 1.22 \\times \\frac{5 \\times 10^{-7}\\,\\text{m}}{2.4\\,\\text{m}} \\approx 2.54 \\times 10^{-7}\\,\\text{rad}$。由于 $1\\,\\text{rad} \\approx 2.06 \\times 10^5$ 角秒，折合约 $0.052$ 角秒。',
    formulaLatex: '\\theta_{\\min} = 1.22\\frac{\\lambda}{D} \\approx 2.5 \\times 10^{-7}\\,\\text{rad}'
  },
  {
    id: 'q-em-optics-4',
    topicId: 'em-optics',
    pillarId: 'electromagnetism',
    level: 2,
    type: 'pitfall',
    stem: '在双缝干涉实验中，两缝间距为 $d$、每条缝自身宽度为 $a$，且满足 $d = 3a$。远场屏上本应出现的第 $3$ 级干涉亮纹（$d\\sin\\theta = 3\\lambda$）突然消失了，其物理原因是？',
    options: [
      '该角度超出了 $\\sin\\theta \\le 1$ 的几何极限',
      '缺级现象：当 $d\\sin\\theta = 3\\lambda$ 时恰好满足单缝衍射第一级暗纹条件 $a\\sin\\theta = \\lambda$，干涉亮纹被单缝衍射包络调制为零',
      '两束光在该处偏振方向变为互相垂直',
      '光的相干长度小于 $3\\lambda$'
    ],
    answer: 1,
    hint: '双缝总光强是“双缝干涉因子”与“单缝衍射包络因子”的乘积。',
    explanation: '有限缝宽的双缝光强为 $I(\\theta) = I_0 \\cos^2\\!\\left(\\frac{\\pi d\\sin\\theta}{\\lambda}\\right)\\left(\\frac{\\sin\\beta}{\\beta}\\right)^2$。当 $d/a = 3$ 时，第 $3, 6, 9, \\dots$ 级干涉主极大恰好落在单缝衍射极小值 $a\\sin\\theta = m\\lambda$ 处，导致缺级。',
    formulaLatex: '\\frac{d\\sin\\theta}{a\\sin\\theta} = \\frac{k}{m} = \\frac{d}{a}'
  },

  // ==================== 8. em-gauge (electromagnetism, level 4) ====================
  {
    id: 'q-em-gauge-1',
    topicId: 'em-gauge',
    pillarId: 'electromagnetism',
    level: 4,
    type: 'intuition',
    stem: '在阿哈罗诺夫-玻姆（Aharonov-Bohm）效应中，电子束绕过一根内部有磁通 $\\Phi_B$、外部磁场 $\\mathbf{B} \\equiv \\mathbf{0}$ 的无限长理想螺线管发生双缝干涉，结果干涉条纹随 $\\Phi_B$ 发生明显移动。这说明了什么深刻物理事实？',
    options: [
      '在量子力学中，电磁势 $A_\\mu$ 并非纯粹的数学辅助工具，其沿闭合回路的规范不变环路积分（威尔逊圈）具有直接可观测的物理效应',
      '螺线管外部必然存在未被屏蔽的漏磁场直接对电子施加洛伦兹力',
      '麦克斯韦方程组在微观尺度下完全失效',
      '电子具有内在磁单极荷'
    ],
    answer: 0,
    hint: '电子全程处于 $\\mathbf{B}=0$ 区域，但矢势 $\\mathbf{A}$ 在管外非零且其环路积分等于管内磁通。',
    explanation: '尽管电子路径上 $\\mathbf{B} = \\nabla\\times\\mathbf{A} = \\mathbf{0}$，但由斯托克斯定理 $\\oint \\mathbf{A}\\cdot d\\mathbf{l} = \\Phi_B \\neq 0$。波函数绕螺线管两侧获得相对量子相位 $\\Delta\\phi = \\frac{q}{\\hbar}\\Phi_B$，证明电磁场在量子层面是 $U(1)$ 纤维丛上的联络（规范势）。',
    formulaLatex: '\\Delta\\phi = \\frac{q}{\\hbar}\\oint \\mathbf{A}\\cdot d\\mathbf{l} = \\frac{q\\Phi_B}{\\hbar}'
  },
  {
    id: 'q-em-gauge-2',
    topicId: 'em-gauge',
    pillarId: 'electromagnetism',
    level: 4,
    type: 'derivation',
    stem: '对电磁标势 $\\varphi$ 与矢势 $\\mathbf{A}$ 施加规范变换 $\\mathbf{A}\' = \\mathbf{A} + \\nabla\\chi$，为保证电场 $\\mathbf{E} = -\\nabla\\varphi - \\frac{\\partial\\mathbf{A}}{\\partial t}$ 与磁场 $\\mathbf{B} = \\nabla\\times\\mathbf{A}$ 均保持严格不变，标势 $\\varphi$ 必须同步变换为？',
    options: [
      '$\\varphi\' = \\varphi + \\frac{\\partial\\chi}{\\partial t}$',
      '$\\varphi\' = \\varphi + \\nabla^2\\chi$',
      '$\\varphi\' = \\varphi - \\frac{\\partial\\chi}{\\partial t}$',
      '$\\varphi\' = \\varphi$'
    ],
    answer: 2,
    hint: '把 $\\mathbf{A}\'$ 代入 $\\mathbf{E} = -\\nabla\\varphi\' - \\frac{\\partial\\mathbf{A}\'}{\\partial t}$，要求多出来的 $\\nabla(\\partial_t\\chi)$ 项恰好抵消。',
    explanation: '由 $\\nabla\\times(\\nabla\\chi) \\equiv 0$ 知 $\\mathbf{B}$ 自动不变。代入 $\\mathbf{E}\' = -\\nabla\\varphi\' - \\frac{\\partial\\mathbf{A}}{\\partial t} - \\nabla\\frac{\\partial\\chi}{\\partial t}$，为使 $\\mathbf{E}\' = \\mathbf{E}$，必须令 $\\varphi\' = \\varphi - \\frac{\\partial\\chi}{\\partial t}$。协变形式即 $A\'_\\mu = A_\\mu - \\partial_\\mu\\chi$（取决于度规符号约定）。',
    formulaLatex: '\\mathbf{A}\' = \\mathbf{A} + \\nabla\\chi, \\quad \\varphi\' = \\varphi - \\frac{\\partial\\chi}{\\partial t}'
  },
  {
    id: 'q-em-gauge-3',
    topicId: 'em-gauge',
    pillarId: 'electromagnetism',
    level: 4,
    type: 'modeling',
    stem: '在带电粒子的量子力学中，要求薛定谔方程（或狄拉克方程）在局域 $U(1)$ 相位变换 $\\psi(\\mathbf{r},t) \\to e^{i q\\chi(\\mathbf{r},t)/\\hbar}\\psi(\\mathbf{r},t)$ 下保持形式不变，必须将普通偏导数替换为协变导数（最小耦合）。其空间分量形式为？',
    options: [
      '$\\mathbf{D} = \\nabla + \\frac{iq}{\\hbar}\\mathbf{A}$',
      '$\\mathbf{D} = \\nabla - \\frac{iq}{\\hbar}\\mathbf{A}$',
      '$\\mathbf{D} = \\nabla + \\frac{q}{\\hbar}\\mathbf{B}$',
      '$\\mathbf{D} = \\nabla - \\frac{iq}{\\hbar}\\mathbf{E}$'
    ],
    answer: 1,
    hint: '考虑正则动量算符 $\\hat{\\mathbf{p}} = -i\\hbar\\nabla$ 与机械动量 $\\hat{\\mathbf{p}} - q\\mathbf{A}$ 的关系。',
    explanation: '机械动量算符为 $\\hat{\\mathbf{p}} - q\\mathbf{A} = -i\\hbar\\left(\\nabla - \\frac{iq}{\\hbar}\\mathbf{A}\\right)$。当 $\\psi \\to e^{iq\\chi/\\hbar}\\psi$ 且 $\\mathbf{A} \\to \\mathbf{A} + \\nabla\\chi$ 时，$\\left(\\nabla - \\frac{iq}{\\hbar}\\mathbf{A}\'\\right)\\psi\' = e^{iq\\chi/\\hbar}\\left(\\nabla - \\frac{iq}{\\hbar}\\mathbf{A}\\right)\\psi$，严格实现局域规范不变性。',
    formulaLatex: '\\mathbf{D} = \\nabla - \\frac{iq}{\\hbar}\\mathbf{A}, \\quad \\hat{\\boldsymbol{\\pi}} = -i\\hbar\\mathbf{D} = \\hat{\\mathbf{p}} - q\\mathbf{A}'
  },
  {
    id: 'q-em-gauge-4',
    topicId: 'em-gauge',
    pillarId: 'electromagnetism',
    level: 4,
    type: 'pitfall',
    stem: '在库仑规范（$\\nabla\\cdot\\mathbf{A} = 0$）下，标势满足泊松方程 $\\nabla^2\\varphi = -\\rho/\\varepsilon_0$，这意味着 $\\varphi(\\mathbf{r},t)$ 会随远处电荷分布瞬时变化。这是否违背了狭义相对论的因果律？',
    options: [
      '是的，这表明静电场相互作用以超光速传播',
      '是的，因此库仑规范在相对论电动力学中被严格禁止使用',
      '不违背，因为库仑规范下 $\\varphi$ 永远恒等于零',
      '不违背，因为标势 $\\varphi$ 本身不是可观测物理量；物理电场 $\\mathbf{E} = -\\nabla\\varphi - \\partial_t\\mathbf{A}$ 中，$-\\partial_t\\mathbf{A}$ 的纵分量恰好抵消了 $-\\nabla\\varphi$ 的瞬时部分，使总电场严格按光速推迟传播'
    ],
    answer: 3,
    hint: '区分“规范依赖的势”与“规范不变的可观测场 $\\mathbf{E}, \\mathbf{B}$”。',
    explanation: '库仑规范破坏了显式洛伦兹协变性，但未破坏物理因果律。在计算物理电场 $\\mathbf{E}$ 时，矢势时间导数 $-\\partial_t\\mathbf{A}$ 中包含一个精确抵消标势瞬时超距作用的项，最终可观测的 $\\mathbf{E}$ 和 $\\mathbf{B}$ 严格遵守光锥因果律。',
    formulaLatex: '\\nabla\\cdot\\mathbf{A} = 0, \\quad \\mathbf{E} = -\\nabla\\varphi - \\frac{\\partial\\mathbf{A}}{\\partial t} \\;(\\text{strictly causal})'
  },

  // ==================== 9. thm-laws (thermodynamics, level 1) ====================
  {
    id: 'q-thm-laws-1',
    topicId: 'thm-laws',
    pillarId: 'thermodynamics',
    level: 1,
    type: 'intuition',
    stem: '在恒温恒压（$T, P$ 恒定）且无非体积功的条件下，一个封闭热力学系统自发演化趋向平衡态的方向判据是？',
    options: [
      '内能 $U$ 趋于极小',
      '吉布斯自由能 $G = U - TS + PV$ 趋于极小（$\\Delta G \\le 0$）',
      '系统自身熵 $S$ 必须单调增大',
      '焓 $H = U + PV$ 趋于极大'
    ],
    answer: 1,
    hint: '将热力学第二定律应用于“系统 + 恒温恒压大热源/压源”这一孤立复合体。',
    explanation: '系统与环境总熵增 $\\Delta S_{\\text{tot}} = \\Delta S - \\frac{\\Delta H}{T} \\ge 0$，两边乘以 $-T$ 即得 $\\Delta G = \\Delta H - T\\Delta S \\le 0$。恒温恒容下则是亥姆霍兹自由能 $F = U - TS$ 趋于极小。',
    formulaLatex: 'G = U - TS + PV, \\quad (dG)_{T,P} \\le 0'
  },
  {
    id: 'q-thm-laws-2',
    topicId: 'thm-laws',
    pillarId: 'thermodynamics',
    level: 1,
    type: 'derivation',
    stem: '一理想卡诺热机工作在高温热源 $T_H = 600\\,\\text{K}$ 与低温热源 $T_C = 300\\,\\text{K}$ 之间。若每个循环从高温热源吸收热量 $Q_H = 1000\\,\\text{J}$，则该热机对外做的最大净功 $W$ 为？',
    options: [
      '$500\\,\\text{J}$',
      '$250\\,\\text{J}$',
      '$667\\,\\text{J}$',
      '$1000\\,\\text{J}$'
    ],
    answer: 0,
    hint: '先用卡诺效率公式 $\\eta_C = 1 - T_C/T_H$ 算出效率，再乘以吸热量 $Q_H$。',
    explanation: '卡诺热机最高效率为 $\\eta_C = 1 - \\frac{T_C}{T_H} = 1 - \\frac{300}{600} = 50\\%$。因此对外做功 $W = \\eta_C Q_H = 0.5 \\times 1000\\,\\text{J} = 500\\,\\text{J}$，其余 $500\\,\\text{J}$ 必须排放给低温热源以维持循环总熵变 $\\Delta S = 0$。',
    formulaLatex: '\\eta_C = 1 - \\frac{T_C}{T_H}, \\quad W = \\eta_C Q_H = 500\\,\\text{J}'
  },
  {
    id: 'q-thm-laws-3',
    topicId: 'thm-laws',
    pillarId: 'thermodynamics',
    level: 1,
    type: 'modeling',
    stem: '将 $1\\,\\text{mol}$ 理想气体在恒温 $T$ 下从体积 $V_1$ 经绝热真空自由膨胀到体积 $V_2 = 2V_1$。此不可逆过程中气体的熵变 $\\Delta S$ 为？',
    options: [
      '$0$（因为过程绝热，$\\delta Q = 0$）',
      '$-R\\ln 2$',
      '$R\\ln 2$',
      '$2R$'
    ],
    answer: 2,
    hint: '熵是状态函数！构造一个连接相同初末态的可逆等温膨胀过程来计算 $\\Delta S$。',
    explanation: '理想气体内能仅依赖温度，真空自由膨胀不做功也不吸热，故末态温度不变（$T_2 = T_1$）。因为熵是状态函数，改用可逆等温膨胀路径计算：$\\Delta S = \\int_{V_1}^{2V_1} \\frac{P\\,dV}{T} = nR\\ln\\frac{V_2}{V_1} = R\\ln 2 > 0$。',
    formulaLatex: '\\Delta S = nR\\ln\\frac{V_2}{V_1} = R\\ln 2 > 0'
  },
  {
    id: 'q-thm-laws-4',
    topicId: 'thm-laws',
    pillarId: 'thermodynamics',
    level: 1,
    type: 'pitfall',
    stem: '某工程方案声称：“一台电热泵的制热性能系数（COP）高达 $4.0$，即消耗 $1\\,\\text{kWh}$ 电能可向室内输送 $4\\,\\text{kWh}$ 热量，这显然违背了能量守恒定律。” 对此说法的正确评判是？',
    options: [
      '该评判正确，任何热力学设备效率都不可能超过 $100\\%$',
      '该评判正确，只有核反应才能使输出热能大于输入电能',
      '该评判错误，因为能量守恒在热力学第二定律下不成立',
      '该评判错误，热泵不是凭空造热，而是消耗 $1\\,\\text{kWh}$ 功从室外低温环境搬运了 $3\\,\\text{kWh}$ 热量入室，完全符合能量守恒且上限为 $\\text{COP}_{\\max} = T_H/(T_H - T_C)$'
    ],
    answer: 3,
    hint: '画一下热泵的能量流图：室内得热 $Q_H = W + Q_C$。',
    explanation: '热泵从低温室外吸热 $Q_C$，结合输入电功 $W$，向高温室内放热 $Q_H = W + Q_C$，能量严格守恒。卡诺热泵制热系数上限 $\\text{COP}_C = \\frac{T_H}{T_H - T_C}$；例如 $T_H = 300\\,\\text{K}, T_C = 270\\,\\text{K}$ 时理论上限可达 $10$，故 $\\text{COP}=4$ 完全合法。',
    formulaLatex: '\\text{COP}_{\\text{heat}} = \\frac{Q_H}{W} \\le \\frac{T_H}{T_H - T_C}'
  },

  // ==================== 10. thm-boltzmann (thermodynamics, level 2) ====================
  {
    id: 'q-thm-boltzmann-1',
    topicId: 'thm-boltzmann',
    pillarId: 'thermodynamics',
    level: 2,
    type: 'intuition',
    stem: '玻尔兹曼熵公式 $S = k_B \\ln \\Omega$ 刻在玻尔兹曼的墓碑上。从统计力学视角理解，“孤立系统熵增”的微观本质是？',
    options: [
      '每个微观粒子在碰撞中都倾向于减速并损失能量',
      '粒子间存在一种排斥力把所有分子推向容器边缘',
      '系统在等概率遍历微观态时，宏观上压倒性地停留在对应微观态数目 $\\Omega$ 极大的平衡宏观态上',
      '微观动力学方程本身在时间反演下不对称'
    ],
    answer: 2,
    hint: '比较“全部 $10^{23}$ 个分子挤在左半边”与“左右均匀分布”各自对应的微观态数目 $\\Omega$。',
    explanation: '微观力学方程是时间反演对称的，但对应宏观均匀平衡态的相空间体积（微观态数 $\\Omega$）比非平衡态大出天文数量级（如 $2^{10^{23}}$ 倍）。因此从低 $\\Omega$ 态出发的孤立系统几乎必然演化向 $\\Omega$ 极大的平衡态。',
    formulaLatex: 'S = k_B \\ln \\Omega'
  },
  {
    id: 'q-thm-boltzmann-2',
    topicId: 'thm-boltzmann',
    pillarId: 'thermodynamics',
    level: 2,
    type: 'derivation',
    stem: '已知正则系综配分函数 $Z(\\beta) = \\sum_i e^{-\\beta E_i}$（其中 $\\beta = \\frac{1}{k_B T}$）。利用配分函数直接导出系统平均内能 $\\langle E \\rangle$ 的精确表达式为？',
    options: [
      '$\\langle E \\rangle = -\\frac{\\partial \\ln Z}{\\partial \\beta}$',
      '$\\langle E \\rangle = \\frac{\\partial \\ln Z}{\\partial \\beta}$',
      '$\\langle E \\rangle = -k_B T \\ln Z$',
      '$\\langle E \\rangle = \\frac{\\partial Z}{\\partial T}$'
    ],
    answer: 0,
    hint: '对 $\\ln Z$ 关于 $\\beta$ 求偏导：$\\frac{\\partial \\ln Z}{\\partial \\beta} = \\frac{1}{Z}\\frac{\\partial Z}{\\partial \\beta}$。',
    explanation: '计算 $-\\frac{\\partial \\ln Z}{\\partial \\beta} = -\\frac{1}{Z}\\sum_i (-E_i)e^{-\\beta E_i} = \\sum_i E_i \\frac{e^{-\\beta E_i}}{Z} = \\sum_i P_i E_i = \\langle E \\rangle$。而 $-k_B T\\ln Z$ 是亥姆霍兹自由能 $F$。',
    formulaLatex: '\\langle E \\rangle = -\\frac{\\partial \\ln Z}{\\partial \\beta}, \\quad F = -k_B T \\ln Z'
  },
  {
    id: 'q-thm-boltzmann-3',
    topicId: 'thm-boltzmann',
    pillarId: 'thermodynamics',
    level: 2,
    type: 'modeling',
    stem: '在室温 $T = 300\\,\\text{K}$ 下，某双原子理想气体（如 $\\text{N}_2$）的转动自由度已被充分激发，而振动自由度尚未激发（被量子能隙冻结）。由经典能量均分定理估算其定容摩尔热容 $C_V$ 约为？',
    options: [
      '$\\frac{3}{2}R$',
      '$\\frac{5}{2}R$',
      '$\\frac{7}{2}R$',
      '$3R$'
    ],
    answer: 1,
    hint: '统计有效二次型自由度数 $f$：3 个平动自由度 + 2 个转动自由度。',
    explanation: '线性双原子分子有 3 个平动自由度和 2 个垂直于分子轴的转动自由度（共 $f=5$）。由能量均分定理，每摩尔内能 $U = \\frac{f}{2}RT = \\frac{5}{2}RT$，故 $C_V = \\left(\\frac{\\partial U}{\\partial T}\\right)_V = \\frac{5}{2}R$。',
    formulaLatex: 'U = \\frac{f}{2}RT \\implies C_V = \\frac{5}{2}R \\quad (f = 3 + 2)'
  },
  {
    id: 'q-thm-boltzmann-4',
    topicId: 'thm-boltzmann',
    pillarId: 'thermodynamics',
    level: 2,
    type: 'pitfall',
    stem: '麦克斯韦速率分布给出的最概然速率 $v_p$、平均速率 $\\bar{v}$ 与方均根速率 $v_{\\text{rms}}$ 三者的严格大小排序，以及经典统计中吉布斯佯谬（同种气体混合熵不为零）的根本解决途径分别是？',
    options: [
      '$v_p > \\bar{v} > v_{\\text{rms}}$；通过引入分子体积修正解决吉布斯佯谬',
      '$v_p = \\bar{v} = v_{\\text{rms}}$；通过提高温度解决吉布斯佯谬',
      '$v_{\\text{rms}} > v_p > \\bar{v}$；通过考虑分子间范德华引力解决吉布斯佯谬',
      '$v_p < \\bar{v} < v_{\\text{rms}}$；必须在相空间配分函数中除以全同粒子置换因子 $N!$ 以体现量子全同性'
    ],
    answer: 3,
    hint: '速率分布有向右的长尾巴，故均值与方均根大于峰值；全同粒子交换不产生新微观态。',
    explanation: '麦克斯韦速率分布三个特征速率比例为 $v_p : \\bar{v} : v_{\\text{rms}} = \\sqrt{2} : \\sqrt{8/\\pi} : \\sqrt{3} \\approx 1.414 : 1.596 : 1.732$，故 $v_p < \\bar{v} < v_{\\text{rms}}$。吉布斯佯谬源于经典力学将全同粒子误当作可分辨粒子，除以 $N!$ 后熵恢复广延性，同种气体混合熵为零。',
    formulaLatex: 'v_p = \\sqrt{\\frac{2k_B T}{m}} < \\bar{v} = \\sqrt{\\frac{8k_B T}{\\pi m}} < v_{\\text{rms}} = \\sqrt{\\frac{3k_B T}{m}}'
  },

  // ==================== 11. thm-phase (thermodynamics, level 3) ====================
  {
    id: 'q-thm-phase-1',
    topicId: 'thm-phase',
    pillarId: 'thermodynamics',
    level: 3,
    type: 'intuition',
    stem: '在二维铁磁伊辛模型中，温度从高于居里温度 $T_c$ 降至低于 $T_c$ 时，系统从无序顺磁态（平均磁化强度 $M = 0$）转变为自发磁化态（$M = +M_0$ 或 $-M_0$）。尽管哈密顿量 $H = -J\\sum_{\\langle i,j\\rangle} s_i s_j$ 仍具有精确的 $\\mathbb{Z}_2$ 翻转对称性（$s_i \\to -s_i$），基态却只选定了其中一个方向。这一现象称为？',
    options: [
      '自发对称破缺（Spontaneous Symmetry Breaking）',
      '动力学遍历性增强',
      '量子退相干坍缩',
      '显式对称破缺（由强外磁场导致）'
    ],
    answer: 0,
    hint: '规律（哈密顿量）对称，但最低自由能态（基态）不具备该对称性。',
    explanation: '当 $T < T_c$ 时，自由能景观从单势阱变为双势阱（墨西哥帽的一维版本），系统在热力学极限下自发落入两个简并极小值之一，打破了哈密顿量原本的 $\\mathbb{Z}_2$ 对称性，即自发对称破缺。',
    formulaLatex: 'H = -J\\sum_{\\langle i,j\\rangle} s_i s_j, \\quad \\langle s_i \\rangle = \\pm M_0 \\neq 0 \\;(T < T_c)'
  },
  {
    id: 'q-thm-phase-2',
    topicId: 'thm-phase',
    pillarId: 'thermodynamics',
    level: 3,
    type: 'derivation',
    stem: '在朗道二级相变唯象理论中，自由能密度展开为 $f(m) = f_0 + \\frac{1}{2}a(T - T_c)m^2 + \\frac{1}{4}b m^4$（其中 $a > 0, b > 0$）。求 $T < T_c$ 时平衡序参量 $m$ 随温度变化的临界指数 $\\beta$（满足 $|m| \\propto (T_c - T)^\\beta$）为？',
    options: [
      '$\\beta = 1$',
      '$\\beta = 1/4$',
      '$\\beta = 1/2$',
      '$\\beta = 1/8$'
    ],
    answer: 2,
    hint: '令 $\\frac{\\partial f}{\\partial m} = 0$ 求解非零极小值 $m$。',
    explanation: '极值条件 $\\frac{\\partial f}{\\partial m} = a(T - T_c)m + b m^3 = 0$。当 $T < T_c$ 时非零稳定解为 $m = \\pm\\sqrt{\\frac{a(T_c - T)}{b}} \\propto (T_c - T)^{1/2}$，故平均场临界指数 $\\beta = 1/2$。（注：二维伊辛模型严格解为 $\\beta = 1/8$，因低维涨落显著。）',
    formulaLatex: '|m| = \\sqrt{\\frac{a(T_c - T)}{b}} \\propto (T_c - T)^{1/2}'
  },
  {
    id: 'q-thm-phase-3',
    topicId: 'thm-phase',
    pillarId: 'thermodynamics',
    level: 3,
    type: 'modeling',
    stem: '在重整化群（RG）与临界现象理论中，流体气液临界点与三维单轴铁磁体（三维伊辛模型）尽管微观相互作用完全不同，却测得完全相同的临界指数（如 $\\beta \\approx 0.326, \\nu \\approx 0.630$）。决定系统所属“普适类”的核心宏观因素是？',
    options: [
      '分子的摩尔质量与精确化学键能',
      '晶格常数的精确数值',
      '样本的宏观几何外形',
      '空间维度 $d$ 与序参量的对称性（维度 $n$）以及相互作用力程'
    ],
    answer: 3,
    hint: '在临界点处关联长度 $\\xi \\to \\infty$，所有微观短程细节都在粗粒化过程中被抹平。',
    explanation: '临界点处关联长度发散（$\\xi \\to \\infty$），系统呈现尺度不变性。重整化群流表明，微观细节大多是“无关算符”，真正决定临界指数普适类的只有空间维度 $d$、序参量对称性（两者均为标量 $\\mathbb{Z}_2$ 对称）以及相互作用是否为短程。',
    formulaLatex: '\\xi \\propto |T - T_c|^{-\\nu} \\to \\infty'
  },
  {
    id: 'q-thm-phase-4',
    topicId: 'thm-phase',
    pillarId: 'thermodynamics',
    level: 3,
    type: 'pitfall',
    stem: '关于一维最近邻短程相互作用伊辛模型（$d=1$）在有限温度 $T > 0$ 下能否发生自发铁磁相变，下列判断正确的是？',
    options: [
      '能发生相变，其居里温度为 $T_c = 2J/k_B$',
      '不能在任何有限温度 $T > 0$ 发生相变，因为在 $d=1$ 中引入一个畴壁只需有限能量 $2J$，却带来 $k_B T\\ln N$ 的熵增益，热力学极限下自由能变化 $\\Delta F = 2J - k_B T\\ln N < 0$ 必然摧毁长程序',
      '只要耦合常数 $J$ 足够大，一维伊辛模型就能在室温下保持铁磁性',
      '只有当自旋数目 $N$ 为偶数时才能发生相变'
    ],
    answer: 1,
    hint: '用派尔斯（Peierls）畴壁论证比较能量代价 $\\Delta E$ 与熵增益 $T\\Delta S$。',
    explanation: '在一维链中翻转一段自旋只需制造一个（或两个）点状畴壁，能量代价为常数 $2J$，而畴壁可置于 $N$ 个位置中的任意一处，熵增 $\\Delta S = k_B\\ln N$。当 $N \\to \\infty$ 时，对任意 $T > 0$ 均有 $\\Delta F = 2J - k_B T\\ln N \\to -\\infty$，因此一维短程伊辛模型在 $T > 0$ 无自发磁化（$T_c = 0$）。',
    formulaLatex: '\\Delta F = 2J - k_B T\\ln N < 0 \\quad (\\forall T > 0,\\; N \\to \\infty)'
  },

  // ==================== 12. thm-noneq (thermodynamics, level 4) ====================
  {
    id: 'q-thm-noneq-1',
    topicId: 'thm-noneq',
    pillarId: 'thermodynamics',
    level: 4,
    type: 'intuition',
    stem: '涨落-耗散定理（Fluctuation-Dissipation Theorem）是连接平衡态微扰与非平衡输运的桥梁，其最著名的实例之一是爱因斯坦关系 $D = \\mu k_B T$。它揭示的核心物理统一性是？',
    options: [
      '系统在无外力平衡态下的自发热涨落（扩散 $D$）与受微弱外力驱动时的耗散响应（迁移率 $\\mu$ / 阻尼 $\\gamma$）源于同一微观热库碰撞机制',
      '温度越高，阻尼耗散必然越小',
      '布朗粒子的运动轨迹是可微的光滑曲线',
      '耗散系统不需要满足能量守恒'
    ],
    answer: 0,
    hint: '液体分子的随机撞击既推动花粉做无规则扩散，又在花粉被外力拉动时提供黏滞阻力。',
    explanation: '爱因斯坦关系 $D = \\frac{k_B T}{\\gamma}$（其中 $\\gamma = 6\\pi\\eta a$ 为斯托克斯阻力系数）以及电阻热噪声的约翰逊-奈奎斯特公式 $\\langle V^2 \\rangle = 4 k_B T R \\Delta f$，都是涨落-耗散定理的具体体现：热库驱动的随机涨落强度与耗散系数严格成正比。',
    formulaLatex: 'D = \\frac{k_B T}{\\gamma} = \\frac{k_B T}{6\\pi\\eta a}'
  },
  {
    id: 'q-thm-noneq-2',
    topicId: 'thm-noneq',
    pillarId: 'thermodynamics',
    level: 4,
    type: 'derivation',
    stem: '一维自由布朗粒子在长时间尺度（$t \\gg m/\\gamma$，过阻尼扩散区）下，其概率密度 $P(x,t)$ 满足扩散方程 $\\frac{\\partial P}{\\partial t} = D\\frac{\\partial^2 P}{\\partial x^2}$。从原点 $x=0$ 出发经过时间 $t$ 后，均方位移 $\\langle x^2(t) \\rangle$ 等于？',
    options: [
      '$D t^2$',
      '$\\sqrt{2Dt}$',
      '$2 D t$',
      '$6 D t$'
    ],
    answer: 2,
    hint: '注意题目限定的是“一维”布朗运动（三维才是 $6Dt$）。',
    explanation: '一维扩散方程从 $\\delta(x)$ 出发的格林函数解为高斯分布 $P(x,t) = \\frac{1}{\\sqrt{4\\pi D t}}e^{-x^2/(4Dt)}$，其方差即均方位移 $\\langle x^2(t) \\rangle = 2Dt$。在 $d$ 维空间中则为 $\\langle \\mathbf{r}^2(t) \\rangle = 2dDt$。',
    formulaLatex: '\\langle x^2(t) \\rangle = 2Dt \\quad (1\\text{D}), \\qquad \\langle \\mathbf{r}^2(t) \\rangle = 6Dt \\quad (3\\text{D})'
  },
  {
    id: 'q-thm-noneq-3',
    topicId: 'thm-noneq',
    pillarId: 'thermodynamics',
    level: 4,
    type: 'modeling',
    stem: '在精密低温电子学测量中，一个阻值为 $R = 10\\,\\text{k}\\Omega$ 的电阻在室温 $T = 300\\,\\text{K}$、测量带宽 $\\Delta f = 1\\,\\text{MHz}$ 下，由约翰逊-奈奎斯特热噪声公式 $v_{\\text{rms}} = \\sqrt{4 k_B T R \\Delta f}$ 估算其均方根噪声电压（$k_B \\approx 1.38 \\times 10^{-23}\\,\\text{J/K}$）约为？',
    options: [
      '$1.3\\,\\text{nV}$',
      '$1.3\\,\\text{mV}$',
      '$13\\,\\text{V}$',
      '$13\\,\\mu\\text{V}$'
    ],
    answer: 3,
    hint: '先算 $4 k_B T \\approx 1.66 \\times 10^{-20}\\,\\text{J}$，再乘以 $R\\Delta f = 10^4 \\times 10^6 = 10^{10}$ 后开方。',
    explanation: '$v_{\\text{rms}}^2 = 4 \\times 1.38 \\times 10^{-23} \\times 300 \\times 10^4 \\times 10^6 \\approx 1.66 \\times 10^{-10}\\,\\text{V}^2$，开平方得 $v_{\\text{rms}} \\approx 1.29 \\times 10^{-5}\\,\\text{V} \\approx 13\\,\\mu\\text{V}$。这解释了为何射电望远镜与量子比特读出放大器需工作在极低温下。',
    formulaLatex: 'v_{\\text{rms}} = \\sqrt{4 k_B T R \\Delta f} \\approx 13\\,\\mu\\text{V}'
  },
  {
    id: 'q-thm-noneq-4',
    topicId: 'thm-noneq',
    pillarId: 'thermodynamics',
    level: 4,
    type: 'pitfall',
    stem: '雅辛斯基恒等式（Jarzynski equality）$\\langle e^{-\\beta W} \\rangle = e^{-\\beta \\Delta F}$ 适用于远离平衡态的任意快速驱动过程。利用琴生不等式可推出 $\\langle W \\rangle \\ge \\Delta F$。那么在单次微观纳米拉伸实验中，有没有可能观测到单条轨迹的做功 $W < \\Delta F$？',
    options: [
      '绝对不可能，因为这会公然违背热力学第二定律',
      '可能！热力学第二定律对微观小系统是统计平均意义上的 $\\langle W \\rangle \\ge \\Delta F$，单次轨迹因热涨落可以短暂出现 $W < \\Delta F$（瞬时“负熵产生”），且这类稀缺轨迹对指数平均 $\\langle e^{-\\beta W} \\rangle$ 贡献极大',
      '只有当系统温度降到绝对零度时才可能出现 $W < \\Delta F$',
      '雅辛斯基恒等式只适用于准静态可逆过程'
    ],
    answer: 1,
    hint: '如果每条轨迹都严格满足 $W > \\Delta F$，那么 $\\langle e^{-\\beta W} \\rangle$ 会严格小于 $e^{-\\beta \\Delta F}$，等式就无法成立！',
    explanation: '在单分子光镊拉伸 DNA 等微观非平衡实验中，热涨落与自由能差同量级。为了使 $\\langle e^{-\\beta W} \\rangle = e^{-\\beta \\Delta F}$ 成立，必须存在一定概率的轨迹满足 $W < \\Delta F$。这并不违背热力学第二定律，反而将其精确推广为随机热力学的涨落定理。',
    formulaLatex: '\\langle e^{-\\beta W} \\rangle = e^{-\\beta \\Delta F} \\implies \\langle W \\rangle \\ge \\Delta F'
  },

  // ==================== 13. rel-special (relativity, level 2) ====================
  {
    id: 'q-rel-special-1',
    topicId: 'rel-special',
    pillarId: 'relativity',
    level: 2,
    type: 'intuition',
    stem: '在狭义相对论的闵可夫斯基时空中，不同惯性参考系测得同一对事件的时间间隔 $\\Delta t$ 和空间距离 $\\Delta x$ 各自不同，但下列哪个物理量在所有惯性系之间严格保持洛伦兹不变？',
    options: [
      '时空间隔的平方 $\\Delta s^2 = c^2\\Delta t^2 - \\Delta x^2 - \\Delta y^2 - \\Delta z^2$',
      '两个事件发生的时间顺序（无论它们是类时还是类空间隔）',
      '运动物体的三维空间长度 $L$',
      '粒子的相对论动能 $E_k$'
    ],
    answer: 0,
    hint: '类比欧几里得空间中旋转不变量 $x^2 + y^2$，在洛伦兹变换下不变的是双曲度规间隔。',
    explanation: '洛伦兹变换是闵可夫斯基时空的伪正交旋转，严格保持时空间隔 $\\Delta s^2 = c^2\\Delta t^2 - \\Delta\\mathbf{r}^2$ 不变。注意类空间隔（$\\Delta s^2 < 0$）的两个事件在不同惯性系中时间先后顺序可以颠倒，唯有类时/类光间隔的因果顺序绝对不变。',
    formulaLatex: '\\Delta s^2 = c^2\\Delta t^2 - \\Delta x^2 - \\Delta y^2 - \\Delta z^2 = \\text{inv.}'
  },
  {
    id: 'q-rel-special-2',
    topicId: 'rel-special',
    pillarId: 'relativity',
    level: 2,
    type: 'derivation',
    stem: '一个静质量为 $m_0$ 的粒子以速度 $v = 0.6c$ 运动（洛伦兹因子 $\\gamma = 1/\\sqrt{1 - v^2/c^2}$）。它的总相对论能量 $E$ 与动能 $E_k$ 分别为？',
    options: [
      '$E = 1.6 m_0 c^2,\\; E_k = 0.6 m_0 c^2$',
      '$E = 1.18 m_0 c^2,\\; E_k = 0.18 m_0 c^2$',
      '$E = 1.25 m_0 c^2,\\; E_k = 0.25 m_0 c^2$',
      '$E = 1.5 m_0 c^2,\\; E_k = 0.5 m_0 c^2$'
    ],
    answer: 2,
    hint: '先算 $1 - 0.6^2 = 0.64$，开方得 $0.8$，于是 $\\gamma = 5/4 = 1.25$。',
    explanation: '$\\gamma = \\frac{1}{\\sqrt{1 - 0.36}} = \\frac{1}{0.8} = 1.25$。总能量 $E = \\gamma m_0 c^2 = 1.25 m_0 c^2$，动能 $E_k = (\\gamma - 1)m_0 c^2 = 0.25 m_0 c^2$（注意比牛顿近似 $\\frac{1}{2}m_0 v^2 = 0.18 m_0 c^2$ 明显更大）。',
    formulaLatex: '\\gamma = \\frac{1}{\\sqrt{1 - v^2/c^2}} = 1.25, \\quad E_k = (\\gamma - 1)m_0 c^2 = 0.25 m_0 c^2'
  },
  {
    id: 'q-rel-special-3',
    topicId: 'rel-special',
    pillarId: 'relativity',
    level: 2,
    type: 'modeling',
    stem: '高空大气层约 $10\\,\\text{km}$ 处由宇宙线产生的 $\\mu$ 子（静止平均寿命 $\\tau_0 \\approx 2.2\\,\\mu\\text{s}$）以 $v \\approx 0.995c$（$\\gamma \\approx 10$）竖直向下飞行。不考虑相对论时它们平均只能飞约 $660\\,\\text{m}$ 就会衰变，但地面探测器却大量观测到它们。从地面观测者与 $\\mu$ 子自身参考系看，原因分别是？',
    options: [
      '地面系看是因为 $\\mu$ 子速度超过了光速；$\\mu$ 子系看是因为引力加速',
      '两个参考系都只能用时间膨胀来解释',
      '两个参考系都只能用长度收缩来解释',
      '地面系看是 $\\mu$ 子寿命时间膨胀至 $\\gamma\\tau_0 \\approx 22\\,\\mu\\text{s}$（可飞约 $6.6\\,\\text{km}$）；$\\mu$ 子系看是大气层厚度发生洛伦兹收缩至 $10\\,\\text{km}/\\gamma \\approx 1\\,\\text{km}$'
    ],
    answer: 3,
    hint: '同一物理事件（到达地面）在两个惯性系中有完全等价但视角互补的几何解释。',
    explanation: '地面系中 $\\mu$ 子的表走慢了 $\\gamma \\approx 10$ 倍，平均飞行距离扩展到 $\\gamma v\\tau_0 \\approx 6.6\\,\\text{km}$，相当比例能存活至地面；而在 $\\mu$ 子静止系中，寿命仍是 $2.2\\,\\mu\\text{s}$，但迎面扑来的大气层厚度收缩为 $L/\\gamma \\approx 1\\,\\text{km}$，两者预言的存活概率完全一致。',
    formulaLatex: '\\Delta t = \\gamma \\tau_0, \\quad L\' = \\frac{L}{\\gamma}'
  },
  {
    id: 'q-rel-special-4',
    topicId: 'rel-special',
    pillarId: 'relativity',
    level: 2,
    type: 'pitfall',
    stem: '关于“双生子佯谬”（哥哥留在地球，弟弟乘高速飞船远航后掉头返回，重逢时弟弟更年轻），下列哪项指出了破除“时间膨胀对称性悖论”的关键物理原因？',
    options: [
      '因为地球引力场比飞船强得多，广义相对论完全主导了结果',
      '两人的世界线并不对称：哥哥始终处于同一惯性系，而弟弟在折返点经历了加速与惯性系切换，在闵可夫斯基时空中折线世界线的固有时 $\\int d\\tau$ 严格短于直线世界线',
      '实际上重逢时两人年龄完全相同，只是飞行途中互相看对方更年轻',
      '弟弟更年轻完全是因为飞船时钟受到了机械加速度损坏'
    ],
    answer: 1,
    hint: '在闵可夫斯基几何中，两点之间“直线”（惯性世界线）对应的固有时最长，而非最短！',
    explanation: '由于度规符号为 $(+,-,-,-)$，固有时 $\\tau = \\int \\sqrt{1 - v^2/c^2}\\,dt$。惯性直线世界线在固定时空端点间使固有时取极大值；弟弟为了返回必然改变惯性系（世界线弯折），其总固有时必然严格小于哥哥。不需要引力即可在狭义相对论内完满解决。',
    formulaLatex: '\\tau = \\int \\sqrt{1 - \\frac{v^2(t)}{c^2}}\\,dt < \\Delta t_{\\text{inertial}}'
  },

  // ==================== 14. rel-tensor (relativity, level 3) ====================
  {
    id: 'q-rel-tensor-1',
    topicId: 'rel-tensor',
    pillarId: 'relativity',
    level: 3,
    type: 'intuition',
    stem: '在四维协变电动力学中，电场 $\\mathbf{E}$ 和磁场 $\\mathbf{B}$ 统一装配在一个反对称二阶电磁场张量 $F^{\\mu\\nu}$ 中。这说明电场和磁场在相对论视角下的关系是？',
    options: [
      '电场和磁场是同一电磁场张量在不同惯性参考系下的不同分量切片，洛伦兹助推会使 $\\mathbf{E}$ 与 $\\mathbf{B}$ 相互混合',
      '电场是真标量，磁场是真矢量，二者在任何变换下永不混合',
      '在任何参考系中若 $\\mathbf{B} = \\mathbf{0}$，则必有 $\\mathbf{E} = \\mathbf{0}$',
      '电场与磁场的模长各自独立保持洛伦兹不变'
    ],
    answer: 0,
    hint: '静止点电荷周围只有纯静电场；当你相对它匀速运动时，运动的电荷就是电流，会产生什么场？',
    explanation: '在四维时空中，独立存在的是反对称张量 $F^{\\mu\\nu}$。不同惯性系对时空做不同的 $3+1$ 切片，因此一个参考系中的纯静电场在另一个高速参考系中会同时呈现电场与磁场，唯有洛伦兹标量不变量 $F_{\\mu\\nu}F^{\\mu\\nu} \\propto B^2 - E^2/c^2$ 与 $\\mathbf{E}\\cdot\\mathbf{B}$ 保持不变。',
    formulaLatex: 'F_{\\mu\\nu}F^{\\mu\\nu} = 2\\left(B^2 - \\frac{E^2}{c^2}\\right) = \\text{inv.}'
  },
  {
    id: 'q-rel-tensor-2',
    topicId: 'rel-tensor',
    pillarId: 'relativity',
    level: 3,
    type: 'derivation',
    stem: '采用度规 $\\eta_{\\mu\\nu} = \\text{diag}(1,-1,-1,-1)$，粒子四维动量为 $p^\\mu = (E/c, \\mathbf{p})$。计算洛伦兹标量缩并 $p_\\mu p^\\mu = \\eta_{\\mu\\nu}p^\\mu p^\\nu$，得到的相对论色散关系（质壳条件）是？',
    options: [
      '$E^2 + p^2 c^2 = m_0^2 c^4$',
      '$E = p c + m_0 c^2$',
      '$E^2 - p^2 c^2 = m_0^2 c^4$',
      '$E^2 - p^2 c^2 = 0$（对所有粒子恒成立）'
    ],
    answer: 2,
    hint: '在粒子静止系中 $\\mathbf{p}=\\mathbf{0}, E = m_0 c^2$，标量值在所有惯性系相等。',
    explanation: '$p_\\mu p^\\mu = (E/c)^2 - |\\mathbf{p}|^2$。在静止系中其值为 $(m_0 c)^2$，故在任意惯性系均有 $E^2 - p^2 c^2 = m_0^2 c^4$。对无静质量光子（$m_0 = 0$），退化为 $E = pc$。',
    formulaLatex: 'p_\\mu p^\\mu = \\frac{E^2}{c^2} - |\\mathbf{p}|^2 = m_0^2 c^2'
  },
  {
    id: 'q-rel-tensor-3',
    topicId: 'rel-tensor',
    pillarId: 'relativity',
    level: 3,
    type: 'modeling',
    stem: '在高能对撞机中，已知一对相反方向飞行的光子能量均为 $E_\\gamma = 0.511\\,\\text{MeV}$（每个光子静质量为零）。这对双光子系统的总不变质量（质心系等效静质量）$M_{\\text{inv}}$ 等于？',
    options: [
      '$0$（因为两个光子静质量均为零）',
      '$0.511\\,\\text{MeV}/c^2$',
      '$0.723\\,\\text{MeV}/c^2$',
      '$1.022\\,\\text{MeV}/c^2$'
    ],
    answer: 3,
    hint: '不变质量不具可加性！必须先对四维动量做矢量相加 $P^\\mu = p_1^\\mu + p_2^\\mu$，再求模长。',
    explanation: '两光子动量大小相等方向相反，总动量 $\\mathbf{P} = \\mathbf{p}_1 + \\mathbf{p}_2 = \\mathbf{0}$，总能量 $E_{\\text{tot}} = 2E_\\gamma = 1.022\\,\\text{MeV}$。由 $M_{\\text{inv}}c^2 = \\sqrt{E_{\\text{tot}}^2 - P^2 c^2} = 1.022\\,\\text{MeV}$，恰好等于一对正负电子的静质能（这也是正负电子湮灭的逆过程阈值）。',
    formulaLatex: 'M_{\\text{inv}}c^2 = \\sqrt{(E_1+E_2)^2 - |\\mathbf{p}_1+\\mathbf{p}_2|^2 c^2} = 2E_\\gamma'
  },
  {
    id: 'q-rel-tensor-4',
    topicId: 'rel-tensor',
    pillarId: 'relativity',
    level: 3,
    type: 'pitfall',
    stem: '关于电磁场的能量-动量张量 $T^{\\mu\\nu}$，其 $T^{00}$ 分量代表能量密度，$T^{0i}$ 代表能流密度（坡印廷矢量除以 $c$）。那么真空中纯电磁场能动张量的迹 $T^\\mu_{\\ \\mu} = \\eta_{\\mu\\nu}T^{\\mu\\nu}$ 等于多少，且这反映了电磁理论的什么对称性？',
    options: [
      '迹为正值 $2u_{\\text{em}}$，反映电磁场具有非零静质量',
      '迹严格为零（$T^\\mu_{\\ \\mu} = 0$），反映了四维时空中的经典麦克斯韦理论具有经典标度不变性（共形不变性）与光子零静质量',
      '迹恒等于 $-u_{\\text{em}}$，对应暗能量状态方程',
      '迹仅在静电场下为零，电磁波中不为零'
    ],
    answer: 1,
    hint: '回忆辐射压强 $P = \\frac{1}{3}u$，而对角能动张量在各向同性辐射下的迹为 $u - 3P$。',
    explanation: '电磁场能动张量 $T^{\\mu\\nu} = \\frac{1}{\\mu_0}(F^{\\mu\\alpha}F^\\nu_{\\ \\alpha} - \\frac{1}{4}\\eta^{\\mu\\nu}F_{\\alpha\\beta}F^{\\alpha\\beta})$。在 $d=4$ 维时空中 $\\eta_{\\mu\\nu}\\eta^{\\mu\\nu} = 4$，故 $T^\\mu_{\\ \\mu} = \\frac{1}{\\mu_0}(F^{\\mu\\alpha}F_{\\mu\\alpha} - \\frac{4}{4}F_{\\alpha\\beta}F^{\\alpha\\beta}) \\equiv 0$。这直接给出光子气体状态方程 $P = u/3$ 与经典共形不变性。',
    formulaLatex: 'T^\\mu_{\\ \\mu} = u - 3P = 0 \\quad (d = 4)'
  },

  // ==================== 15. rel-gr (relativity, level 3) ====================
  {
    id: 'q-rel-gr-1',
    topicId: 'rel-gr',
    pillarId: 'relativity',
    level: 3,
    type: 'intuition',
    stem: '爱因斯坦的“最快乐思想”——等效原理指出：在一个足够小的封闭实验室中，自由落体参考系与无引力深空中的惯性系在局域物理实验上不可区分。由此直接推出的光在引力场中的行为是？',
    options: [
      '光线在引力场中会发生偏折，且从强引力势阱爬出时会发生引力红移',
      '光线因为静质量为零，完全不受任何引力场影响，始终沿欧几里得直线传播',
      '光线在引力场中只发生频移，不会发生轨迹弯曲',
      '强引力场会使真空局域光速大于 $c$'
    ],
    answer: 0,
    hint: '想象一部在深空向上匀加速的电梯：水平射入的光束相对电梯地板会画出什么轨迹？',
    explanation: '在向上匀加速电梯中，水平光线相对电梯向下弯曲；且从电梯底部射向顶部的光因顶部在光传播期间加速离开而产生多普勒红移。由等效原理，静态引力场中光线必然弯曲（引力透镜）并产生引力红移。',
    formulaLatex: '\\frac{\\Delta \\nu}{\\nu} \\approx -\\frac{\\Delta \\Phi}{c^2}'
  },
  {
    id: 'q-rel-gr-2',
    topicId: 'rel-gr',
    pillarId: 'relativity',
    level: 3,
    type: 'derivation',
    stem: '球对称不旋转不带电黑洞由史瓦西度规描述，其事件视界半径（史瓦西半径 $r_s$）的精确表达式为？',
    options: [
      '$r_s = \\frac{GM}{c^2}$',
      '$r_s = \\frac{2GM}{c}$',
      '$r_s = \\frac{2GM}{c^2}$',
      '$r_s = \\sqrt{\\frac{2GM}{c^2}}$'
    ],
    answer: 2,
    hint: '检查量纲 $[GM/c^2] = \\text{m}$，且系数 2 恰好与经典逃逸速度 $\\sqrt{2GM/r} = c$ 一致。',
    explanation: '史瓦西度规为 $ds^2 = \\left(1 - \\frac{2GM}{c^2 r}\\right)c^2 dt^2 - \\left(1 - \\frac{2GM}{c^2 r}\\right)^{-1}dr^2 - r^2 d\\Omega^2$。令时间度规分量 $g_{00} = 0$ 即得事件视界半径 $r_s = \\frac{2GM}{c^2}$。太阳质量的史瓦西半径约为 $2.95\\,\\text{km}$。',
    formulaLatex: 'r_s = \\frac{2GM}{c^2}'
  },
  {
    id: 'q-rel-gr-3',
    topicId: 'rel-gr',
    pillarId: 'relativity',
    level: 3,
    type: 'modeling',
    stem: '全球定位系统（GPS）卫星运行在高度约 $20200\\,\\text{km}$ 的中地球轨道（速度约 $3.9\\,\\text{km/s}$）。如果不对卫星原子钟进行相对论修正，下列关于狭义相对论（速度变慢）与广义相对论（高处引力弱变快）两项效应综合结果的估算正确的是？',
    options: [
      '狭义相对论效应占主导，卫星钟每天比地面钟慢约 $38\\,\\mu\\text{s}$',
      '两项效应恰好精确抵消，无需修正',
      '两项效应都在皮秒量级，对定位毫无影响',
      '广义相对论效应（每天快约 $45\\,\\mu\\text{s}$）压倒狭义相对论效应（每天慢约 $7\\,\\mu\\text{s}$），卫星钟每天净快约 $38\\,\\mu\\text{s}$，若不修正每天将累积约 $11\\,\\text{km}$ 定位误差'
    ],
    answer: 3,
    hint: '高轨道卫星引力势明显高于地面，广义相对论时间变快占优势，再乘以光速 $c \\cdot 38\\,\\mu\\text{s}$ 估算距离误差。',
    explanation: 'GPS 卫星高速运动导致狭义相对论时间膨胀约 $-7\\,\\mu\\text{s/天}$，而高轨道弱引力势导致广义相对论时间加快约 $+45\\,\\mu\\text{s/天}$，净效应为 $+38\\,\\mu\\text{s/天}$。乘以光速 $3\\times 10^8\\,\\text{m/s}$，每天定位漂移高达 $11.4\\,\\text{km}$！',
    formulaLatex: '\\frac{\\Delta t}{t} \\approx \\frac{\\Delta \\Phi}{c^2} - \\frac{v^2}{2c^2} \\approx +4.46 \\times 10^{-10}'
  },
  {
    id: 'q-rel-gr-4',
    topicId: 'rel-gr',
    pillarId: 'relativity',
    level: 3,
    type: 'pitfall',
    stem: '在史瓦西度规中，当径向坐标 $r \\to r_s$ 时，$g_{rr} = (1 - r_s/r)^{-1} \\to \\infty$。这是否意味着事件视界 $r = r_s$ 处时空曲率无穷大，宇航员飞越视界瞬间就会被潮汐力撕碎？',
    options: [
      '是的，$g_{rr}$ 发散证明 $r = r_s$ 是物理真奇点，任何物质在视界处必被撕碎',
      '不是！$r = r_s$ 只是史瓦西坐标系导致的坐标奇点，克雷奇曼曲率标量 $K = R_{\\mu\\nu\\rho\\sigma}R^{\\mu\\nu\\rho\\sigma} = \\frac{12 r_s^2}{r^6}$ 在 $r = r_s$ 处完全有限（超大质量黑洞视界处潮汐力甚至比地球表面还温和）；真正的物理奇点在 $r = 0$',
      '不是，因为事件视界内部时空完全平坦',
      '是的，且宇航员需要无穷大的自身固有时才能到达 $r = r_s$'
    ],
    answer: 1,
    hint: '检查曲率不变量 $K = 48 G^2 M^2 / (c^4 r^6)$ 在 $r = r_s$ 处的值，注意 $r_s \\propto M$，故视界处 $K \\propto 1/M^4$。',
    explanation: '变换到克鲁斯卡尔或爱丁顿-芬克尔斯坦坐标即可消除 $r=r_s$ 处的度规发散。视界处潮汐力 $\\propto M/r_s^3 \\propto 1/M^2$，因此对于银河系中心级别的超大质量黑洞，宇航员穿越视界时甚至毫无局域异样感觉，且仅耗时有限固有时。真正曲率发散的奇点在 $r = 0$。',
    formulaLatex: 'K = R_{\\mu\\nu\\rho\\sigma}R^{\\mu\\nu\\rho\\sigma} = \\frac{48 G^2 M^2}{c^4 r^6}'
  },

  // ==================== 16. rel-gw (relativity, level 4) ====================
  {
    id: 'q-rel-gw-1',
    topicId: 'rel-gw',
    pillarId: 'relativity',
    level: 4,
    type: 'intuition',
    stem: '电磁波的最低阶辐射是电偶极辐射，而广义相对论中引力波的最低阶辐射却是“质量四极辐射”（没有质量单极和偶极辐射）。其最根本的物理原因是？',
    options: [
      '能量（质量）守恒禁止单极辐射，线性动量与角动量守恒禁止质量偶极与流偶极辐射，因此最低阶非零辐射只能是随时间变化的质量四极矩',
      '引力常数 $G$ 太小，导致偶极辐射无法探测',
      '引力波是纵波，无法由偶极振荡产生',
      '只有黑洞才能产生引力波，普通物质没有引力偶极矩'
    ],
    answer: 0,
    hint: '对比电荷有正负（电偶极矩二阶导可非零），而引力荷（质能）恒正且孤立系统总动量 $\\dot{\\mathbf{d}} = \\mathbf{P} = \\text{const}$。',
    explanation: '质量单极矩 $M$ 守恒（$\\dot{M}=0$），质量偶极矩一阶导 $\\dot{\\mathbf{D}} = \\sum m_a \\mathbf{v}_a = \\mathbf{P}$ 守恒，故二阶导 $\\ddot{\\mathbf{D}} = \\mathbf{0}$，不存在质量偶极引力辐射。因此引力波由质量四极矩的三阶时间导数主导，且引力子自旋为 $2$。',
    formulaLatex: 'h_{ij}^{\\text{TT}} = \\frac{2G}{c^4 r}\\ddot{Q}_{ij}^{\\text{TT}}(t - r/c)'
  },
  {
    id: 'q-rel-gw-2',
    topicId: 'rel-gw',
    pillarId: 'relativity',
    level: 4,
    type: 'derivation',
    stem: '一对质量相等的双黑洞以轨道角频率 $\\omega_{\\text{orb}}$ 绕共同质心做圆周运动。由于系统旋转 $180^\\circ$（半个轨道周期）后质量四极矩分布就恢复原状，其辐射出的主频引力波频率 $f_{\\text{GW}}$ 与轨道频率 $f_{\\text{orb}}$ 满足？',
    options: [
      '$f_{\\text{GW}} = \\frac{1}{2} f_{\\text{orb}}$',
      '$f_{\\text{GW}} = f_{\\text{orb}}$',
      '$f_{\\text{GW}} = 2 f_{\\text{orb}}$',
      '$f_{\\text{GW}} = 4 f_{\\text{orb}}$'
    ],
    answer: 2,
    hint: '质量四极矩 $Q_{ij} \\propto x_i x_j$ 是坐标的二次函数，$\\cos^2(\\omega_{\\text{orb}}t)$ 的振荡频率是多少？',
    explanation: '圆轨道坐标 $x(t) = R\\cos(\\omega_{\\text{orb}}t)$，四极矩分量 $Q_{xx} \\propto \\cos^2(\\omega_{\\text{orb}}t) = \\frac{1}{2}[1 + \\cos(2\\omega_{\\text{orb}}t)]$，因此引力波频率恰好是双星轨道频率的 2 倍：$f_{\\text{GW}} = 2 f_{\\text{orb}}$。',
    formulaLatex: 'f_{\\text{GW}} = 2 f_{\\text{orb}}'
  },
  {
    id: 'q-rel-gw-3',
    topicId: 'rel-gw',
    pillarId: 'relativity',
    level: 4,
    type: 'modeling',
    stem: 'LIGO 激光干涉仪的臂长为 $L = 4\\,\\text{km}$。2015 年首次直接探测到的双黑洞并合事件 GW150914 到达地球时的引力波应变峰值约为 $h = \\Delta L / L \\approx 10^{-21}$。则干涉仪臂长的绝对伸缩量 $\\Delta L$ 约为？',
    options: [
      '$4 \\times 10^{-12}\\,\\text{m}$（约原子直径的 $1/25$）',
      '$4 \\times 10^{-15}\\,\\text{m}$（约质子直径）',
      '$4 \\times 10^{-9}\\,\\text{m}$（约分子尺度）',
      '$4 \\times 10^{-18}\\,\\text{m}$（约为质子直径的千分之一）'
    ],
    answer: 3,
    hint: '直接计算 $\\Delta L = h \\cdot L = 10^{-21} \\times 4 \\times 10^3\\,\\text{m}$。',
    explanation: '$\\Delta L = h L = 10^{-21} \\times 4000\\,\\text{m} = 4 \\times 10^{-18}\\,\\text{m}$。质子半径约 $0.84 \\times 10^{-15}\\,\\text{m}$，LIGO 相当于测量出不到质子宽度千分之一的长度变化！',
    formulaLatex: '\\Delta L = h L \\approx 10^{-21} \\times 4\\,\\text{km} = 4 \\times 10^{-18}\\,\\text{m}'
  },
  {
    id: 'q-rel-gw-4',
    topicId: 'rel-gw',
    pillarId: 'relativity',
    level: 4,
    type: 'pitfall',
    stem: '关于引力波的偏振模式及其对自由悬浮质点圆环的作用，下列描述哪项是正确的？',
    options: [
      '引力波的两种独立偏振模式相互垂直（夹角 $90^\\circ$），与电磁波偏振完全相同',
      '引力波是横波，具有“$+$”偏振与“$\\times$”偏振两种张量极化模式，二者相差 $45^\\circ$（因引力子自旋为 $2$），沿传播方向垂直平面内交替在正交方向上拉伸与压缩时空',
      '完美球对称脉动（呼吸模式）的超新星爆炸会产生最强的引力波辐射',
      '引力波穿过物质时会被星际尘埃强烈吸收和散射'
    ],
    answer: 1,
    hint: '回想自旋 $s$ 粒子偏振旋转不变角为 $360^\\circ / s$（自旋 1 光子为 $180^\\circ$，偏振差 $90^\\circ$；自旋 2 引力子呢？）。',
    explanation: '引力波在横向无迹（TT）规范下有两个偏振态 $h_+$ 和 $h_\\times$，互转 $45^\\circ$ 相互转换，旋转 $180^\\circ$ 恢复自身。完美球对称脉动没有非零四极矩（伯克霍夫定理），根本不辐射引力波；且引力波与物质耦合极弱，几乎无吸收穿透宇宙。',
    formulaLatex: 'h_{\\mu\\nu}^{\\text{TT}} = \\begin{pmatrix} 0 & 0 & 0 & 0 \\\\ 0 & h_+ & h_\\times & 0 \\\\ 0 & h_\\times & -h_+ & 0 \\\\ 0 & 0 & 0 & 0 \\end{pmatrix}'
  },

  // ==================== 17. qm-wave (quantum, level 2) ====================
  {
    id: 'q-qm-wave-1',
    topicId: 'qm-wave',
    pillarId: 'quantum',
    level: 2,
    type: 'intuition',
    stem: '能量为 $E$ 的微观粒子入射到高度为 $V_0 > E$、宽度为 $a$ 的一维有限方势垒。在经典力学中粒子必被 $100\\%$ 反射，而量子力学却预言粒子有一定概率穿透势垒（量子隧穿）。在势垒内部 $0 < x < a$ 区域，定态波函数 $\\psi(x)$ 的空间行为是？',
    options: [
      '沿空间呈指数衰减（倏逝波 $e^{-\\kappa x}$ 与 $e^{+\\kappa x}$ 的组合），而非振荡波，因此在有限宽势垒出口处波函数幅值仍非零',
      '波函数在势垒内部严格恒等于零，粒子是瞬移过去的',
      '波函数在势垒内部以更短的波长剧烈振荡',
      '粒子向环境借取了真实能量使总能量暂时超过 $V_0$'
    ],
    answer: 0,
    hint: '观察定态薛定谔方程 $\\psi\'\'(x) = \\frac{2m(V_0 - E)}{\\hbar^2}\\psi(x)$ 中右端系数的符号。',
    explanation: '当 $E < V_0$ 时，$\\kappa = \\sqrt{2m(V_0 - E)}/\\hbar > 0$，定态薛定谔方程化为 $\\psi\'\' = \\kappa^2\\psi$，解为实指数衰减与增长的线性组合 $Ae^{-\\kappa x} + Be^{\\kappa x}$。只要势垒厚度 $a$ 有限，透射振幅非零，且粒子总能量 $E$ 始终严格守恒。',
    formulaLatex: '\\psi\'\'(x) = \\kappa^2 \\psi(x), \\quad \\kappa = \\frac{\\sqrt{2m(V_0 - E)}}{\\hbar}'
  },
  {
    id: 'q-qm-wave-2',
    topicId: 'qm-wave',
    pillarId: 'quantum',
    level: 2,
    type: 'derivation',
    stem: '质量为 $m$ 的粒子被束缚在宽度为 $L$ 的一维无限深势阱（$0 < x < L$ 内 $V=0$，外部 $V=\\infty$）中。由边界条件 $\\psi(0)=\\psi(L)=0$ 导出其量子化能级 $E_n$（$n=1,2,3,\\dots$）为？',
    options: [
      '$E_n = \\frac{n\\pi^2\\hbar^2}{2mL^2}$',
      '$E_n = \\frac{n^2 h^2}{2mL^2}$',
      '$E_n = \\frac{n^2\\pi^2\\hbar^2}{2mL^2}$',
      '$E_n = \\left(n + \\frac{1}{2}\\right)\\hbar\\omega$'
    ],
    answer: 2,
    hint: '驻波条件 $k_n L = n\\pi$，代入 $E_n = \\frac{\\hbar^2 k_n^2}{2m}$。',
    explanation: '波函数 $\\psi_n(x) = \\sqrt{2/L}\\sin(k_n x)$ 要求 $k_n = n\\pi/L$（$n=1,2,\\dots$）。代入自由粒子能量公式得 $E_n = \\frac{\\hbar^2 k_n^2}{2m} = \\frac{n^2\\pi^2\\hbar^2}{2mL^2} = \\frac{n^2 h^2}{8mL^2}$，基态存在非零零点能 $E_1 > 0$。',
    formulaLatex: 'E_n = \\frac{n^2\\pi^2\\hbar^2}{2mL^2} = \\frac{n^2 h^2}{8mL^2} \\quad (n=1,2,3,\\dots)'
  },
  {
    id: 'q-qm-wave-3',
    topicId: 'qm-wave',
    pillarId: 'quantum',
    level: 2,
    type: 'modeling',
    stem: '扫描隧道显微镜（STM）的超高原子级垂直分辨率源于隧道电流 $I \\propto e^{-2\\kappa d}$ 对针尖-样品间距 $d$ 的指数敏感性。对于典型金属功函数 $\\Phi = V_0 - E \\approx 4\\,\\text{eV}$，衰减常数 $\\kappa = \\sqrt{2m_e\\Phi}/\\hbar \\approx 1.0\\,\\text{\\AA}^{-1}$。若针尖距离仅增加 $\\Delta d = 1\\,\\text{\\AA}$（$0.1\\,\\text{nm}$），隧道电流约衰减为原来的？',
    options: [
      '约 $1/2$',
      '约 $1/e \\approx 37\\%$',
      '约 $1/100$',
      '约 $e^{-2} \\approx 13.5\\%$（近一个数量级）'
    ],
    answer: 3,
    hint: '计算因子 $e^{-2\\kappa \\Delta d}$，注意指数中系数是 $2$（因为电流正比于波函数模平方 $|\\psi|^2$）。',
    explanation: '隧道透射率 $T \\approx e^{-2\\kappa d}$。代入 $\\kappa \\approx 1.0\\,\\text{\\AA}^{-1}$ 与 $\\Delta d = 1\\,\\text{\\AA}$，得 $I\'/I = e^{-2\\times 1.0 \\times 1} = e^{-2} \\approx 0.135$。仅改变一个原子半径的距离，电流就骤降近一个数量级，赋予 STM 亚埃级垂直分辨力。',
    formulaLatex: 'I(d) \\propto e^{-2\\kappa d}, \\quad \\frac{I(d + 1\\,\\text{\\AA})}{I(d)} \\approx e^{-2} \\approx 0.135'
  },
  {
    id: 'q-qm-wave-4',
    topicId: 'qm-wave',
    pillarId: 'quantum',
    level: 2,
    type: 'pitfall',
    stem: '在双缝电子干涉实验中，如果电子束流极其微弱，使得任意时刻仪器中最多只有一个电子飞行，在长时间累积后荧光屏上是否还会出现干涉条纹？如果我们在其中一条缝旁放置探测装置以获知电子究竟通过了哪条缝，又会发生什么？',
    options: [
      '单电子逐个发射不会出现干涉条纹，因为电子必须与另一个电子碰撞才能干涉',
      '单电子逐个发射仍会累积出完整的干涉条纹（单个电子的概率幅同时经过双缝并与自身干涉）；但一旦引入“哪条路径”探测器使路径信息与环境纠缠，干涉条纹便会消失',
      '放置路径探测器后干涉条纹会变得更清晰',
      '单电子发射只会形成均匀分布，与是否探测路径无关'
    ],
    answer: 1,
    hint: '狄拉克名言：“每个光子只与它自己干涉”，同样适用于单电子；而路径信息与干涉可见度满足互补原理。',
    explanation: '量子干涉是单个粒子自身概率幅的相干叠加 $|\\psi_1 + \\psi_2|^2 = |\\psi_1|^2 + |\\psi_2|^2 + 2\\text{Re}(\\psi_1^*\\psi_2)$，单电子逐个入射仍会累积出明暗条纹。一旦探测路径，路径态与探测器正交态 $|D_1\\rangle, |D_2\\rangle$ 纠缠，交叉干涉项乘以 $\\langle D_1|D_2\\rangle = 0$ 而消失。',
    formulaLatex: '|\\psi_1 + \\psi_2|^2 = |\\psi_1|^2 + |\\psi_2|^2 + 2\\text{Re}(\\psi_1^*\\psi_2)'
  },

  // ==================== 18. qm-hilbert (quantum, level 2) ====================
  {
    id: 'q-qm-hilbert-1',
    topicId: 'qm-hilbert',
    pillarId: 'quantum',
    level: 2,
    type: 'intuition',
    stem: '量子力学公设要求所有物理可观测量必须由希尔伯特空间上的厄米算符（自伴算符 $\\hat{A}^\\dagger = \\hat{A}$）表示。厄米性保证的三大核心物理性质是？',
    options: [
      '所有本征值必为实数（测量结果是实数）、不同本征值的本征态相互正交、本征态构成完备基',
      '所有本征值必为正整数、算符必然可逆、本征态必为局域波包',
      '所有厄米算符彼此之间一定对易',
      '厄米算符的作用保持态矢量的模长恒等于 $1$'
    ],
    answer: 0,
    hint: '区分“厄米算符”（对应可观测量，本征值为实数）与“幺正算符”（对应时间演化，保持模长）。',
    explanation: '由 $\\langle \\psi | \\hat{A} \\psi \\rangle = \\langle \\hat{A}^\\dagger \\psi | \\psi \\rangle = \\langle \\hat{A} \\psi | \\psi \\rangle = \\langle \\psi | \\hat{A} \\psi \\rangle^*$，可知本征值必为实数；不同本征值的本征态正交且（对自伴算符）构成完备谱分解。注意保持模长的是幺正算符 $\\hat{U}^\\dagger\\hat{U} = \\hat{I}$。',
    formulaLatex: '\\hat{A}^\\dagger = \\hat{A} \\implies a_n \\in \\mathbb{R}, \\quad \\langle a_m | a_n \\rangle = \\delta_{mn}'
  },
  {
    id: 'q-qm-hilbert-2',
    topicId: 'qm-hilbert',
    pillarId: 'quantum',
    level: 2,
    type: 'derivation',
    stem: '由位置算符 $\\hat{x}$ 与动量算符 $\\hat{p} = -i\\hbar\\frac{d}{dx}$ 的正则对易关系 $[\\hat{x}, \\hat{p}] = i\\hbar$，结合罗伯逊-海森堡广义不确定性关系 $\\Delta A \\Delta B \\ge \\frac{1}{2}|\\langle [\\hat{A}, \\hat{B}] \\rangle|$，导出的位置-动量不确定性下界为？',
    options: [
      '$\\Delta x \\, \\Delta p \\ge h$',
      '$\\Delta x \\, \\Delta p \\ge \\hbar$',
      '$\\Delta x \\, \\Delta p \\ge \\frac{\\hbar}{2}$',
      '$\\Delta x \\, \\Delta p \\ge 0$'
    ],
    answer: 2,
    hint: '将 $|\\langle [\\hat{x}, \\hat{p}] \\rangle| = |i\\hbar| = \\hbar$ 直接代入广义不确定性公式。',
    explanation: '代入 $[\\hat{x}, \\hat{p}] = i\\hbar$，得 $\\Delta x \\, \\Delta p \\ge \\frac{1}{2}|\\langle i\\hbar \\rangle| = \\frac{\\hbar}{2}$。等号恰好对高斯最小不确定度波包成立。',
    formulaLatex: '[\\hat{x}, \\hat{p}] = i\\hbar \\implies \\Delta x \\, \\Delta p \\ge \\frac{\\hbar}{2}'
  },
  {
    id: 'q-qm-hilbert-3',
    topicId: 'qm-hilbert',
    pillarId: 'quantum',
    level: 2,
    type: 'modeling',
    stem: '一维量子谐振子哈密顿量 $\\hat{H} = \\hbar\\omega\\left(\\hat{a}^\\dagger\\hat{a} + \\frac{1}{2}\\right)$，其中升降算符满足 $[\\hat{a}, \\hat{a}^\\dagger] = 1$。若系统处于初态 $|\\psi(0)\\rangle = \\frac{1}{\\sqrt{2}}(|0\\rangle + |1\\rangle)$，则测量其能量得到基态能量 $\\frac{1}{2}\\hbar\\omega$ 的概率以及该态的能量期望值 $\\langle E \\rangle$ 分别为？',
    options: [
      '概率 $1/2$，$\\langle E \\rangle = \\frac{1}{2}\\hbar\\omega$',
      '概率 $1/4$，$\\langle E \\rangle = \\frac{3}{2}\\hbar\\omega$',
      '概率 $1$，$\\langle E \\rangle = \\hbar\\omega$',
      '概率 $1/2$，$\\langle E \\rangle = \\hbar\\omega$'
    ],
    answer: 3,
    hint: '玻恩定则给出概率 $P_n = |c_n|^2$，期望值 $\\langle E \\rangle = P_0 E_0 + P_1 E_1$。',
    explanation: '$P_0 = |1/\\sqrt{2}|^2 = 1/2$，$P_1 = |1/\\sqrt{2}|^2 = 1/2$。因为 $E_0 = \\frac{1}{2}\\hbar\\omega$、$E_1 = \\frac{3}{2}\\hbar\\omega$，所以能量期望值 $\\langle E \\rangle = \\frac{1}{2}\\cdot\\frac{1}{2}\\hbar\\omega + \\frac{1}{2}\\cdot\\frac{3}{2}\\hbar\\omega = \\hbar\\omega$（注意单次测量永远只会测得 $E_0$ 或 $E_1$，不会测得 $\\hbar\\omega$）。',
    formulaLatex: '\\langle E \\rangle = \\sum_n |c_n|^2 E_n = \\frac{1}{2}\\left(\\frac{1}{2}\\hbar\\omega + \\frac{3}{2}\\hbar\\omega\\right) = \\hbar\\omega'
  },
  {
    id: 'q-qm-hilbert-4',
    topicId: 'qm-hilbert',
    pillarId: 'quantum',
    level: 2,
    type: 'pitfall',
    stem: '关于海森堡不确定性原理 $\\Delta x \\, \\Delta p \\ge \\hbar/2$ 的物理本质，下列哪一种理解是严格正确的？',
    options: [
      '粒子其实同时拥有精确的位置和动量，只是我们的测量仪器太粗糙，撞击粒子造成了扰动',
      '不确定性是量子态本身的内禀波性（位置表象与动量表象互为傅里叶变换对），即使尚未进行任何测量，任何量子态都不可能同时具有任意窄的位置分布和动量分布',
      '不确定性仅在微观粒子高速接近光速时才显著',
      '时间 $t$ 在标准非相对论量子力学中也是一个与哈密顿量满足 $[\\hat{t}, \\hat{H}] = i\\hbar$ 的厄米算符'
    ],
    answer: 1,
    hint: '回忆傅里叶分析中的带宽-时宽定理，以及泡利定理关于时间不是算符的结论。',
    explanation: '$\\Delta x\\,\\Delta p \\ge \\hbar/2$ 不是测量技术缺陷，而是希尔伯特空间中态矢量的固有统计涨落界限（源于 $\\psi(x)$ 与 $\\tilde{\\psi}(p)$ 互为傅里叶变换）。此外，由于哈密顿量能谱有下界，泡利证明不存在满足 $[\\hat{t}, \\hat{H}] = i\\hbar$ 的自伴时间算符，时间 $t$ 在标准量子力学中是外部参数。',
    formulaLatex: '\\tilde{\\psi}(p) = \\frac{1}{\\sqrt{2\\pi\\hbar}}\\int_{-\\infty}^{\\infty} \\psi(x) e^{-ipx/\\hbar}\\,dx'
  },

  // ==================== 19. qm-spin (quantum, level 3) ====================
  {
    id: 'q-qm-spin-1',
    topicId: 'qm-spin',
    pillarId: 'quantum',
    level: 3,
    type: 'intuition',
    stem: '1922 年施特恩-格拉赫（Stern-Gerlach）实验让电中性银原子束穿过非均匀磁场，在接收屏上没有观察到连续分布的斑块，而是清晰地分裂为上下两条分立的银斑。这一实验直接证实了？',
    options: [
      '空间量子化与电子具有二值内禀自旋角动量（$s = 1/2$，$m_s = \\pm 1/2$）',
      '银原子核带有整数电荷',
      '电子轨道角动量量子数 $l = 1$ 对应两条谱线',
      '银原子在磁场中发生了电离'
    ],
    answer: 0,
    hint: '轨道角动量 $l$ 为整数时，磁量子数 $m_l$ 有 $2l+1$（奇数）个取值；出现偶数条（2 条）分裂说明什么？',
    explanation: '银原子最外层只有一个 $5s$ 电子（轨道角动量 $l=0$）。非均匀磁场对磁矩施加力 $F_z = \\mu_z \\frac{\\partial B_z}{\\partial z}$，分裂为恰好 2 束（$2s+1=2 \\implies s=1/2$），直接揭示了电子内禀自旋角动量的量子化。',
    formulaLatex: 'F_z = \\mu_z \\frac{\\partial B_z}{\\partial z}, \\quad S_z = \\pm\\frac{\\hbar}{2}'
  },
  {
    id: 'q-qm-spin-2',
    topicId: 'qm-spin',
    pillarId: 'quantum',
    level: 3,
    type: 'derivation',
    stem: '自旋 $1/2$ 粒子的泡利矩阵为 $\\sigma_x = \\begin{pmatrix}0&1\\\\1&0\\end{pmatrix},\\; \\sigma_y = \\begin{pmatrix}0&-i\\\\i&0\\end{pmatrix},\\; \\sigma_z = \\begin{pmatrix}1&0\\\\0&-1\\end{pmatrix}$。计算对易子 $[\\sigma_x, \\sigma_y]$ 与反对易子 $\\{\\sigma_x, \\sigma_y\\}$ 的结果分别是？',
    options: [
      '$[\\sigma_x, \\sigma_y] = i\\sigma_z,\\; \\{\\sigma_x, \\sigma_y\\} = 2I$',
      '$[\\sigma_x, \\sigma_y] = 0,\\; \\{\\sigma_x, \\sigma_y\\} = 2i\\sigma_z$',
      '$[\\sigma_x, \\sigma_y] = 2i\\sigma_z,\\; \\{\\sigma_x, \\sigma_y\\} = 0$',
      '$[\\sigma_x, \\sigma_y] = -2i\\sigma_z,\\; \\{\\sigma_x, \\sigma_y\\} = I$'
    ],
    answer: 2,
    hint: '直接矩阵相乘：$\\sigma_x\\sigma_y = i\\sigma_z$，而 $\\sigma_y\\sigma_x = -i\\sigma_z$。',
    explanation: '计算得 $\\sigma_x\\sigma_y = \\begin{pmatrix}i&0\\\\0&-i\\end{pmatrix} = i\\sigma_z$，$\\sigma_y\\sigma_x = -i\\sigma_z$。因此 $[\\sigma_x, \\sigma_y] = \\sigma_x\\sigma_y - \\sigma_y\\sigma_x = 2i\\sigma_z$，且 $\\{\\sigma_x, \\sigma_y\\} = \\sigma_x\\sigma_y + \\sigma_y\\sigma_x = 0$。乘以 $\\hbar/2$ 即得 $[S_x, S_y] = i\\hbar S_z$。',
    formulaLatex: '[\\sigma_a, \\sigma_b] = 2i\\varepsilon_{abc}\\sigma_c, \\quad \\{\\sigma_a, \\sigma_b\\} = 2\\delta_{ab}I'
  },
  {
    id: 'q-qm-spin-3',
    topicId: 'qm-spin',
    pillarId: 'quantum',
    level: 3,
    type: 'modeling',
    stem: '在量子计算与核磁共振（NMR）的布洛赫球（Bloch sphere）表示中，单量子比特纯态写作 $|\\psi\\rangle = \\cos\\frac{\\theta}{2}|0\\rangle + e^{i\\phi}\\sin\\frac{\\theta}{2}|1\\rangle$。当施加一个共振 $\\pi$ 脉冲（拉比翻转）将初态 $|0\\rangle$（北极）翻转至南极 $|1\\rangle$ 时，布洛赫球上的极角 $\\theta$ 变化了 $\\pi$，而如果态位于赤道上的 $|+\\rangle = \\frac{1}{\\sqrt{2}}(|0\\rangle + |1\\rangle)$，其球坐标 $(\\theta, \\phi)$ 为？',
    options: [
      '$(\\theta, \\phi) = (0, 0)$',
      '$(\\theta, \\phi) = (\\pi, 0)$',
      '$(\\theta, \\phi) = (\\pi/2, \\pi/2)$',
      '$(\\theta, \\phi) = (\\pi/2, 0)$'
    ],
    answer: 3,
    hint: '将 $\\theta = \\pi/2, \\phi = 0$ 代入 $\\cos(\\theta/2)|0\\rangle + e^{i\\phi}\\sin(\\theta/2)|1\\rangle$ 验证。',
    explanation: '当 $\\theta = \\pi/2, \\phi = 0$ 时，$\\cos(\\pi/4) = \\sin(\\pi/4) = 1/\\sqrt{2}$ 且 $e^{i0}=1$，恰好得到 $|+\\rangle = \\frac{1}{\\sqrt{2}}(|0\\rangle + |1\\rangle)$，对应布洛赫球 $+x$ 轴端点（而 $\\phi = \\pi/2$ 对应 $+y$ 轴的 $|+i\\rangle$）。',
    formulaLatex: '|\\psi\\rangle = \\cos\\frac{\\theta}{2}|0\\rangle + e^{i\\phi}\\sin\\frac{\\theta}{2}|1\\rangle'
  },
  {
    id: 'q-qm-spin-4',
    topicId: 'qm-spin',
    pillarId: 'quantum',
    level: 3,
    type: 'pitfall',
    stem: '将自旋 $1/2$ 粒子的旋量态在三维真实空间中绕 $z$ 轴完整旋转 $2\\pi$（$360^\\circ$），旋转算符 $\\hat{R}_z(2\\pi) = e^{-i S_z (2\\pi)/\\hbar} = e^{-i\\pi\\sigma_z}$ 作用在态 $|\\psi\\rangle$ 上会得到什么结果？',
    options: [
      '态矢量完全不变，即 $+|\\psi\\rangle$',
      '态矢量乘以一个负号变为 $-|\\psi\\rangle$，必须旋转 $4\\pi$（$720^\\circ$）才恢复原态；该负号虽不改变单态概率，但可在中子干涉仪中通过相对相位直接测出',
      '自旋向上翻转成自旋向下',
      '粒子会湮灭为光子'
    ],
    answer: 1,
    hint: '因为 $\\sigma_z$ 的本征值是 $\\pm 1$，计算 $e^{-i\\pi(\\pm 1)}$ 等于多少？',
    explanation: '由于 $SU(2)$ 是 $SO(3)$ 的双覆盖，旋量旋转 $2\\pi$ 给出 $e^{\\mp i\\pi} = -1$，即 $|\\psi\\rangle \\to -|\\psi\\rangle$，旋转 $4\\pi$ 才回到 $+|\\psi\\rangle$。1975 年中子干涉实验已通过只旋转其中一束中子自旋 $2\\pi$ 直接观测到了这一反相干涉效应！',
    formulaLatex: '\\hat{R}_z(2\\pi)|\\psi\\rangle = e^{-i\\pi\\sigma_z}|\\psi\\rangle = -|\\psi\\rangle, \\quad \\hat{R}_z(4\\pi) = +I'
  },

  // ==================== 20. qm-entangle (quantum, level 4) ====================
  {
    id: 'q-qm-entangle-1',
    topicId: 'qm-entangle',
    pillarId: 'quantum',
    level: 4,
    type: 'intuition',
    stem: '两粒子处于贝尔自旋单态 $|\\Psi^-\\rangle = \\frac{1}{\\sqrt{2}}(|\\uparrow\\downarrow\\rangle - |\\downarrow\\uparrow\\rangle)$。若 Alice 与 Bob 各自在远离对方的实验室中沿同一方向测量粒子自旋，他们必然得到完全相反的结果；但如果我们只观察 Alice 单个粒子的约化密度矩阵 $\\rho_A = \\text{Tr}_B(|\\Psi^-\\rangle\\langle\\Psi^-|)$，它会是什么态？',
    options: [
      '最大混合态 $\\rho_A = \\frac{1}{2}I$（冯·诺依曼熵最大为 $\\ln 2$），单独看 Alice 的测量结果完全是 $50/50$ 随机的',
      '纯态 $|\\uparrow\\rangle\\langle\\uparrow|$',
      '相干叠加纯态 $|+\\rangle\\langle+|$',
      '零矩阵'
    ],
    answer: 0,
    hint: '整体处于纯态（总熵为 $0$），而最大纠缠态的局部子系统信息完全藏在两体关联之中。',
    explanation: '对 Bob 求偏迹：$\\rho_A = \\frac{1}{2}(|\\uparrow\\rangle\\langle\\uparrow| + |\\downarrow\\rangle\\langle\\downarrow|) = \\frac{1}{2}I$。这正是量子纠缠最惊人的特征：整体拥有完备信息（纯态，熵为 $0$），而任意局部子系统却完全无序（最大混合态）。',
    formulaLatex: '\\rho_A = \\text{Tr}_B(|\\Psi^-\\rangle\\langle\\Psi^-|) = \\frac{1}{2}I, \\quad S(\\rho_A) = \\ln 2'
  },
  {
    id: 'q-qm-entangle-2',
    topicId: 'qm-entangle',
    pillarId: 'quantum',
    level: 4,
    type: 'derivation',
    stem: '在贝尔不等式的 CHSH 检验中，关联组合定义为 $S = |E(a,b) - E(a,b\') + E(a\',b) + E(a\',b\')|$。一切局域隐变量（LHV）理论必须满足经典上限 $|S| \\le 2$，而量子力学利用最大纠缠态配合最优测量角组合所能达到的最高上限（齐雷尔森界，Tsirelson\'s bound）为？',
    options: [
      '$4$',
      '$\\sqrt{2} \\approx 1.414$',
      '$2\\sqrt{2} \\approx 2.828$',
      '$\\pi \\approx 3.142$'
    ],
    answer: 2,
    hint: '取测量夹角使三个关联项为 $\\cos(\\pi/4) = \\frac{\\sqrt{2}}{2}$，一个反号项为 $\\cos(3\\pi/4) = -\\frac{\\sqrt{2}}{2}$。',
    explanation: '对自旋单态 $E(\\theta) = -\\cos\\theta$。选取测量方向 $a=0^\\circ, b=45^\\circ, a\'=90^\\circ, b\'=135^\\circ$，代入得 $S = |-\\frac{\\sqrt{2}}{2} - \\frac{\\sqrt{2}}{2} - \\frac{\\sqrt{2}}{2} - \\frac{\\sqrt{2}}{2}| = 2\\sqrt{2} \\approx 2.828 > 2$，显著违背局域隐变量理论并已获阿斯佩、克劳泽与塞林格等实验反复证实。',
    formulaLatex: '|S|_{\\text{LHV}} \\le 2 < |S|_{\\text{QM,max}} = 2\\sqrt{2} \\approx 2.828'
  },
  {
    id: 'q-qm-entangle-3',
    topicId: 'qm-entangle',
    pillarId: 'quantum',
    level: 4,
    type: 'modeling',
    stem: '在构建超导或离子阱量子计算机时，环境热光子或磁场涨落与量子比特发生不可控纠缠，导致密度矩阵的非对角项（相干项 $\\rho_{01}$）以特征退相干时间 $T_2$ 指数衰减，量子叠加态迅速退化为经典概率混合。这一过程称为？',
    options: [
      '量子隐形传态',
      '受激发射放大',
      '安德森局域化',
      '量子退相干（Quantum Decoherence）'
    ],
    answer: 3,
    hint: '环境对系统执行了连续的“非刻意观测”，抹除了相对相位信息。',
    explanation: '量子退相干是指开放量子系统与庞大环境自由度纠缠后，对环境求偏迹导致系统约化密度矩阵非对角元 $\\rho_{01}(t) \\propto e^{-t/T_2} \\to 0$。这既解释了宏观世界为何呈现经典性，也是量子纠错码必须克服的首要工程瓶颈。',
    formulaLatex: '\\rho(t) = \\begin{pmatrix} \\rho_{00} & \\rho_{01}e^{-t/T_2} \\\\ \\rho_{10}e^{-t/T_2} & \\rho_{11} \\end{pmatrix}'
  },
  {
    id: 'q-qm-entangle-4',
    topicId: 'qm-entangle',
    pillarId: 'quantum',
    level: 4,
    type: 'pitfall',
    stem: '既然纠缠光子对在相距数百公里处仍能瞬时展现超经典关联（违背贝尔不等式），我们能否利用量子纠缠实现“超光速通信”（例如 Alice 通过选择测量基瞬时向 Bob 发送 0 或 1 的信息）？',
    options: [
      '可以，只要把纠缠对数量增加到 $10^6$ 对就能超光速传输比特',
      '不可以！无信号定理（No-Signaling Theorem）证明，无论 Alice 选择什么测量基，Bob 局域测得的约化密度矩阵 $\\rho_B$ 完全不受影响（始终是 $50/50$ 随机）；必须在双方通过经典信道（速度 $\\le c$）比对结果后才能提取关联信息',
      '可以，量子隐形传态就是利用纠缠超光速传送物质',
      '不可以，仅因为目前光纤损耗太大'
    ],
    answer: 1,
    hint: '检查对 Alice 执行任意幺正操作或投影测量后，对 Alice 求偏迹得到的 $\\rho_B$ 是否发生变化。',
    explanation: '无信号定理指出：局域操作 $U_A \\otimes I_B$ 或不带后选择的测量不会改变远端约化密度矩阵 $\\rho_B$。量子隐形传态也必须依赖 Alice 向 Bob 发送 2 比特经典信息（速度 $\\le c$）才能重构目标态，因此量子纠缠与狭义相对论因果律完全相容。',
    formulaLatex: '\\text{Tr}_A\\bigl[(U_A \\otimes I_B)\\rho_{AB}(U_A^\\dagger \\otimes I_B)\\bigr] = \\text{Tr}_A(\\rho_{AB}) = \\rho_B'
  },

  // ==================== 21. cnd-band (condensed, level 2) ====================
  {
    id: 'q-cnd-band-1',
    topicId: 'cnd-band',
    pillarId: 'condensed',
    level: 2,
    type: 'intuition',
    stem: '根据固体物理中的布洛赫定理（Bloch\'s theorem），电子在严格周期性晶格势场 $V(\\mathbf{r} + \\mathbf{R}) = V(\\mathbf{r})$ 中运动时，其本征波函数 $\\psi_{n\\mathbf{k}}(\\mathbf{r}) = e^{i\\mathbf{k}\\cdot\\mathbf{r}}u_{n\\mathbf{k}}(\\mathbf{r})$ 表现为平面波乘以周期调幅函数。这导致的一个惊人物理推论是？',
    options: [
      '电子在完美无缺陷且绝对零度（无声子）的理想周期晶格中可以无散射地自由传播，电阻源于晶格缺陷、杂质与热振动（声子）对周期性的破坏',
      '电子每经过一个原子核就会发生一次剧烈弹性碰撞，平均自由程永远等于晶格常数',
      '周期势场会使所有电子都被死死束缚在单个原子核上无法导电',
      '布洛赫波的晶体动量 $\\hbar\\mathbf{k}$ 与真空自由电子的机械动量完全等同'
    ],
    answer: 0,
    hint: '布洛赫态是周期势哈密顿量的严格定态，定态的概率流密度随时间恒定不变。',
    explanation: '完美周期晶格中的布洛赫态是定态，不会发生散射衰减，这意味着理想静态晶格对电子的电阻为零！真实金属的电阻来自偏离完美周期性的扰动：热晶格振动（声子）、杂质原子、位错与边界散射。',
    formulaLatex: '\\psi_{n\\mathbf{k}}(\\mathbf{r}) = e^{i\\mathbf{k}\\cdot\\mathbf{r}}u_{n\\mathbf{k}}(\\mathbf{r}), \\quad u_{n\\mathbf{k}}(\\mathbf{r}+\\mathbf{R}) = u_{n\\mathbf{k}}(\\mathbf{r})'
  },
  {
    id: 'q-cnd-band-2',
    topicId: 'cnd-band',
    pillarId: 'condensed',
    level: 2,
    type: 'derivation',
    stem: '在半导体能带理论中，电子在能带极值附近的色散关系 $E(k)$ 决定了它的响应惯性。由半经典运动方程 $\\hbar\\dot{k} = F_{\\text{ext}}$ 与群速度 $v_g = \\frac{1}{\\hbar}\\frac{dE}{dk}$，导出的电子有效质量 $m^*$ 为？',
    options: [
      '$m^* = \\hbar^2 \\frac{d^2 E}{dk^2}$',
      '$m^* = \\hbar \\left(\\frac{dE}{dk}\\right)^{-1}$',
      '$m^* = \\hbar^2 \\left(\\frac{d^2 E}{dk^2}\\right)^{-1}$',
      '$m^* = \\frac{1}{\\hbar^2}\\frac{d^2 E}{dk^2}$'
    ],
    answer: 2,
    hint: '计算加速度 $a = \\frac{dv_g}{dt} = \\frac{1}{\\hbar}\\frac{d^2 E}{dk^2}\\dot{k}$，代入 $\\dot{k} = F_{\\text{ext}}/\\hbar$ 与 $a = F_{\\text{ext}}/m^*$ 对比。',
    explanation: '$a = \\frac{dv_g}{dt} = \\frac{1}{\\hbar}\\frac{d^2 E}{dk^2}\\frac{dk}{dt} = \\left(\\frac{1}{\\hbar^2}\\frac{d^2 E}{dk^2}\\right)F_{\\text{ext}}$，故 $m^* = \\hbar^2\\left(\\frac{d^2 E}{dk^2}\\right)^{-1}$。在价带顶部能带向下弯曲（$d^2 E/dk^2 < 0$），电子有效质量为负，等价于带正电、正有效质量的“空穴”。',
    formulaLatex: '\\frac{1}{m^*} = \\frac{1}{\\hbar^2}\\frac{d^2 E(k)}{dk^2}'
  },
  {
    id: 'q-cnd-band-3',
    topicId: 'cnd-band',
    pillarId: 'condensed',
    level: 2,
    type: 'modeling',
    stem: '在硅（Si，禁带宽度 $E_g \\approx 1.12\\,\\text{eV}$）中掺入微量五价磷（P）形成 N 型半导体，与掺入三价硼（B）形成的 P 型半导体结合构成 PN 结。在无外加偏压达到热平衡时，关于耗尽区（空间电荷区）内建电场方向与费米能级 $E_F$ 的描述正确的是？',
    options: [
      '内建电场由 P 区指向 N 区，且 N 区费米能级高于 P 区',
      '热平衡时整个 PN 结不存在内建电场',
      '耗尽区内富含大量自由电子和自由空穴',
      '载流子扩散留下固定电离施主（N 区正电）与受主（P 区负电），形成由 N 区指向 P 区的内建电场阻止进一步扩散，且热平衡时全结费米能级 $E_F$ 处处拉平一致'
    ],
    answer: 3,
    hint: 'N 区多数载流子是电子，向 P 区扩散后在 N 区留下带正电的施主离子核；热平衡要求化学势（费米能级）处处相等。',
    explanation: '电子从 N 向 P 扩散、空穴从 P 向 N 扩散，在交界面 N 侧留下正空间电荷、P 侧留下负空间电荷，产生由 N 指向 P 的内建电场，其漂移电流与扩散电流精确抵消。热平衡的充要条件是费米能级 $E_F$ 在整个结区恒定拉平。',
    formulaLatex: 'V_{\\text{bi}} = \\frac{k_B T}{e}\\ln\\left(\\frac{N_A N_D}{n_i^2}\\right)'
  },
  {
    id: 'q-cnd-band-4',
    topicId: 'cnd-band',
    pillarId: 'condensed',
    level: 2,
    type: 'pitfall',
    stem: '某同学疑惑：“金属钠每个原胞只有 1 个价电子所以导电，而金属镁（Mg）每个原胞有 2 个价电子，按说刚好填满第一个布里渊区的能带，为什么镁依然是优良导体而不是绝缘体？” 其正确解释是？',
    options: [
      '因为镁的价电子不服从泡利不相容原理',
      '在三维晶体中，不同结晶学方向上的布里渊区边界能量高度不同，导致第一能带顶部与第二能带底部在能量上发生交叠，电子溢出到第二能带，使两个能带都只是部分填充，因此仍为金属',
      '因为室温热激发足以跨越 $10\\,\\text{eV}$ 的禁带',
      '镁实际上是绝缘体，导电仅靠表面氧化层'
    ],
    answer: 1,
    hint: '一维模型中每个能带之间总有带隙，但三维晶体中第一带顶（某方向）可以高于第二带底（另一方向）。',
    explanation: '二维与三维晶体中，虽然偶数个价电子足以填满一个布里渊区体积，但如果第一能带在某方向的高点能量高于第二能带在另一方向的低点（能带交叠），费米面就会同时切割两个能带，留下大量未占据态，故碱土金属（Be, Mg, Ca 等）均为良导体。',
    formulaLatex: 'E_{1,\\max}(\\mathbf{k}_A) > E_{2,\\min}(\\mathbf{k}_B) \\implies \\text{Band Overlap (Metal)}'
  },

  // ==================== 22. cnd-phonon (condensed, level 3) ====================
  {
    id: 'q-cnd-phonon-1',
    topicId: 'cnd-phonon',
    pillarId: 'condensed',
    level: 3,
    type: 'intuition',
    stem: '在一维双原子链（原胞内含质量分别为 $M_1, M_2$ 的两个不同原子）的晶格振动色散谱中，除了长波极限下频率 $\\omega(q \\to 0) \\to 0$ 的“声学支”外，还出现了一支在 $q=0$ 处具有有限高频率的“光学支”。这两种模式在长波极限（$q \\to 0$）下的微观振动图像区别是？',
    options: [
      '声学支中同一原胞内两原子同相平动（类似宏观声波）；光学支中同一原胞内两原子反相相对振动（质心不动），若为离子晶体则产生振荡电偶极矩从而强烈吸收红外光',
      '声学支只存在于液体中，光学支只存在于真空中',
      '光学支的传播速度等于真空光速 $c$',
      '声学支是量子化的，光学支是纯粹经典的'
    ],
    answer: 0,
    hint: '如果原胞内两个原子朝相反方向振动，即使波长趋于无穷大（所有原胞同步），原子间的弹簧依然剧烈伸缩，故恢复力与频率非零！',
    explanation: '当 $q \\to 0$ 时，声学支对应整个晶体刚性平移，恢复力为零故 $\\omega_{\\text{ac}}(0) = 0$；光学支对应原胞内正负离子反相振动，产生交变电偶极矩，与红外电磁波强烈耦合，因而得名“光学支”。',
    formulaLatex: '\\omega_{\\text{op}}(0) = \\sqrt{2\\kappa\\left(\\frac{1}{M_1} + \\frac{1}{M_2}\\right)} > 0'
  },
  {
    id: 'q-cnd-phonon-2',
    topicId: 'cnd-phonon',
    pillarId: 'condensed',
    level: 3,
    type: 'derivation',
    stem: '根据德拜（Debye）声子模型，三维绝缘晶体在极低温（$T \\ll \\Theta_D$，远低于德拜温度）下，晶格声子贡献的定容热容 $C_V$ 随绝对温度 $T$ 满足著名的德拜标度律。该幂律关系是？',
    options: [
      '$C_V \\propto T$',
      '$C_V \\propto T^2$',
      '$C_V \\propto T^3$',
      '$C_V \\propto e^{-\\Theta_D/T}$'
    ],
    answer: 2,
    hint: '三维声子态密度 $g(\\omega) \\propto \\omega^2$，热激发能量 $U \\propto \\int_0^\\infty \\frac{\\omega^3 d\\omega}{e^{\\hbar\\omega/k_B T}-1} \\propto T^4$，再对 $T$ 求导。',
    explanation: '低温下只有长波线性色散声学声子（$\\omega = v_s q$）被激发。三维态密度 $g(\\omega) \\propto \\omega^2$，内能 $U = \\int \\hbar\\omega g(\\omega) n_B(\\omega)\\,d\\omega \\propto T^4$，对温度求导得 $C_V = \\frac{\\partial U}{\\partial T} \\propto T^3$（德拜 $T^3$ 定律），完美取代了爱因斯坦模型在低温下衰减过快的指数律。',
    formulaLatex: 'C_V = \\frac{12\\pi^4}{5} N k_B \\left(\\frac{T}{\\Theta_D}\\right)^3 \\propto T^3 \\quad (T \\ll \\Theta_D)'
  },
  {
    id: 'q-cnd-phonon-3',
    topicId: 'cnd-phonon',
    pillarId: 'condensed',
    level: 3,
    type: 'modeling',
    stem: '在低温金属（如铜在 $T = 1\\text{--}10\\,\\text{K}$）热容实验中，总热容同时包含传导电子贡献与晶格声子贡献，可写为 $C_V(T) = \\gamma T + A T^3$。实验物理学家为了从数据中同时精确提取电子索末菲系数 $\\gamma$ 与德拜系数 $A$，最标准的作图拟合方法是？',
    options: [
      '绘制 $C_V$ 对 $T$ 的双对数图',
      '绘制 $C_V / T^3$ 对 $T$ 的线性图',
      '绘制 $\\ln C_V$ 对 $1/T$ 的阿伦尼乌斯图',
      '绘制 $C_V / T$ 对 $T^2$ 的曲线，其纵截距即为电子系数 $\\gamma$，斜率即为声子系数 $A$'
    ],
    answer: 3,
    hint: '将方程 $C_V = \\gamma T + A T^3$ 两边同时除以 $T$，观察它关于 $T^2$ 的函数形式。',
    explanation: '两边同除以 $T$ 得 $\\frac{C_V}{T} = \\gamma + A T^2$。以 $T^2$ 为横轴、$C_V/T$ 为纵轴作图将呈完美直线：纵轴截距直接给出电子费米面态密度相关的 $\\gamma$，斜率 $A$ 直接给出德拜温度 $\\Theta_D$。',
    formulaLatex: '\\frac{C_V(T)}{T} = \\gamma + A T^2'
  },
  {
    id: 'q-cnd-phonon-4',
    topicId: 'cnd-phonon',
    pillarId: 'condensed',
    level: 3,
    type: 'pitfall',
    stem: '绝缘晶体中热传导主要由声子输运完成。为什么仅考虑声子间的“正常过程”（Normal process，$\\mathbf{q}_1 + \\mathbf{q}_2 = \\mathbf{q}_3$）无法产生有限的热阻，必须引入“倒格矢散射过程”（Umklapp process，$\\mathbf{q}_1 + \\mathbf{q}_2 = \\mathbf{q}_3 + \\mathbf{G}$）？',
    options: [
      '正常过程不满足能量守恒',
      '正常过程保持声子总晶体动量 $\\sum \\hbar\\mathbf{q}$ 守恒，无法衰减净热流；唯有倒格矢散射（U 过程）将动量差 $\\hbar\\mathbf{G}$ 传递给整个晶格，才能反转声子流方向并产生热阻',
      '倒格矢散射只发生在绝对零度附近',
      '正常过程只能发生在金属电子之间，声子不存在正常过程'
    ],
    answer: 1,
    hint: '热流正比于总声子动量流；如果两声子碰撞前后总波矢不变，热流会衰减吗？',
    explanation: '正常散射过程严格保持 $\\sum \\hbar\\mathbf{q}$ 不变，因此不会削弱宏观热流。在高温或足够大波矢下，两声子波矢之和超出第一布里渊区，折回第一布里渊区时相差一个非零倒格矢 $\\mathbf{G}$（Umklapp 过程），将动量转移给晶格整体，这才是纯净绝缘体高温热阻（$\\kappa \\propto 1/T$）的根源。',
    formulaLatex: '\\mathbf{q}_1 + \\mathbf{q}_2 = \\mathbf{q}_3 + \\mathbf{G} \\quad (\\mathbf{G} \\neq \\mathbf{0})'
  },

  // ==================== 23. cnd-super (condensed, level 3) ====================
  {
    id: 'q-cnd-super-1',
    topicId: 'cnd-super',
    pillarId: 'condensed',
    level: 3,
    type: 'intuition',
    stem: '超导体与“假想的电阻严格为零的理想导体”最本质的实验区分在于迈斯纳效应（Meissner effect）。将超导体置于弱外磁场中再冷却至临界温度 $T_c$ 以下，超导体会表现出？',
    options: [
      '主动将体内原有磁通完全排出体外（体磁感应强度 $\\mathbf{B} = \\mathbf{0}$，即完全抗磁性），而理想导体仅能冻结原有磁通使 $\\partial\\mathbf{B}/\\partial t = \\mathbf{0}$',
      '将外部磁场全部吸引并锁定在内部',
      '仅在 $T < T_c$ 后再加磁场时才排斥磁场，先加磁场再降温则把磁场锁在内部',
      '电阻降为零但磁导率保持与真空完全相同'
    ],
    answer: 0,
    hint: '零电阻只意味着 $\\mathbf{E}=\\mathbf{0} \\implies \\frac{\\partial\\mathbf{B}}{\\partial t} = \\mathbf{0}$（磁通冻结），而迈斯纳效应意味着 $\\mathbf{B} = \\mathbf{0}$ 是热力学平衡态！',
    explanation: '理想导体只满足 $\\dot{\\mathbf{B}}=\\mathbf{0}$，状态依赖加场与降温的历史顺序；而超导体无论先降温还是先加磁场，只要进入超导态就会自发排出内部磁通（$\\mathbf{B} = \\mathbf{0}$，磁化率 $\\chi = -1$），证明超导态是一个真正的热力学平衡相。',
    formulaLatex: '\\mathbf{B}_{\\text{in}} = \\mathbf{0} \\;(\\text{Meissner}), \\quad \\lambda_L = \\sqrt{\\frac{m}{\\mu_0 n_s e^2}}'
  },
  {
    id: 'q-cnd-super-2',
    topicId: 'cnd-super',
    pillarId: 'condensed',
    level: 3,
    type: 'derivation',
    stem: '在超导约瑟夫森结（两块超导体夹一极薄绝缘层）中，库珀对（电荷 $2e$）隧穿满足直流与交流约瑟夫森方程：$I = I_c\\sin\\varphi$ 与 $\\frac{d\\varphi}{dt} = \\frac{2eV}{\\hbar}$。当在结两端施加恒定直流电压 $V$ 时，结中将产生高频交流超导电流，其振荡频率 $f$ 为？',
    options: [
      '$f = \\frac{eV}{h}$',
      '$f = \\frac{2eV}{\\hbar}$',
      '$f = \\frac{2eV}{h} = \\frac{V}{\\Phi_0}$',
      '$f = \\frac{eV}{2h}$'
    ],
    answer: 2,
    hint: '角频率 $\\omega = \\frac{d\\varphi}{dt} = \\frac{2eV}{\\hbar}$，别忘了除以 $2\\pi$ 换算为频率 $f = \\omega/(2\\pi)$，且 $h = 2\\pi\\hbar$。',
    explanation: '由 $\\dot{\\varphi} = \\omega = \\frac{2eV}{\\hbar}$，故频率 $f = \\frac{\\omega}{2\\pi} = \\frac{2eV}{h} \\approx 483.6\\,\\text{GHz/mV}$。其中 $\\Phi_0 = \\frac{h}{2e} \\approx 2.07 \\times 10^{-15}\\,\\text{Wb}$ 为超导磁通量子。交流约瑟夫森效应已被国际计量局用来定义电压标准“伏特”。',
    formulaLatex: 'I = I_c\\sin\\varphi, \\quad f = \\frac{2eV}{h} = \\frac{V}{\\Phi_0}'
  },
  {
    id: 'q-cnd-super-3',
    topicId: 'cnd-super',
    pillarId: 'condensed',
    level: 3,
    type: 'modeling',
    stem: '常规弱耦合 BCS 超导理论预言了绝对零度下的超导能隙 $\\Delta_0$ 与临界温度 $T_c$ 之间存在普适无量纲比值 $2\\Delta_0 \\approx 3.53\\,k_B T_c$。对于铝（Al，$T_c \\approx 1.2\\,\\text{K}$），拆散一个库珀对所需的最小光子能量 $2\\Delta_0$ 约为？（$k_B \\approx 8.62 \\times 10^{-5}\\,\\text{eV/K}$）',
    options: [
      '$3.6\\,\\text{eV}$（可见光波段）',
      '$3.6\\,\\text{meV}$（远红外波段）',
      '$3.6\\,\\text{keV}$（X 射线波段）',
      '$0.36\\,\\text{meV}$（微波/太赫兹波段）'
    ],
    answer: 3,
    hint: '计算 $3.53 \\times 8.62 \\times 10^{-5} \\times 1.2\\,\\text{eV}$。',
    explanation: '$2\\Delta_0 \\approx 3.53 \\times 8.62 \\times 10^{-5}\\,\\text{eV/K} \\times 1.2\\,\\text{K} \\approx 3.65 \\times 10^{-4}\\,\\text{eV} \\approx 0.365\\,\\text{meV}$，对应约 $88\\,\\text{GHz}$ 的毫米波段。这一特征吸收边是证实 BCS 能隙存在的直接光谱证据。',
    formulaLatex: '2\\Delta_0 \\approx 3.528\\,k_B T_c \\approx 0.365\\,\\text{meV} \\;(\\text{Al})'
  },
  {
    id: 'q-cnd-super-4',
    topicId: 'cnd-super',
    pillarId: 'condensed',
    level: 3,
    type: 'pitfall',
    stem: '常规 BCS 超导中，两个原本带同种负电荷、互相库仑排斥的电子为何能配对形成库珀对（Cooper pair）？这一配对的直接实验证据是什么？',
    options: [
      '因为低温下电子电荷符号发生翻转',
      '通过电子-声子相互作用（一个电子极化正离子晶格，吸引延时经过的另一动量相反、自旋相反的电子）在费米面附近产生有效吸引；直接证据是同位素效应 $T_c \\propto M^{-1/2}$',
      '因为磁场把两个电子压在一起，强磁场越有利于常规超导',
      '库珀对是两个电子在实空间紧贴成比原子核还小的分子'
    ],
    answer: 1,
    hint: '离子质量 $M$ 影响声子德拜频率 $\\omega_D \\propto M^{-1/2}$，从而直接影响 $T_c$。',
    explanation: 'BCS 机制中，电子通过交换虚声子在费米面厚度 $\\hbar\\omega_D$ 内产生有效净吸引，在动量空间形成 $(\\mathbf{k}\\uparrow, -\\mathbf{k}\\downarrow)$ 自旋单态配对（实空间相干长度达数百纳米，远大于晶格常数）。更换超导材料同位素质量 $M$ 时测得 $T_c \\propto M^{-1/2}$，成为声子媒介的铁证。',
    formulaLatex: 'k_B T_c \\approx 1.13\\,\\hbar\\omega_D e^{-1/[N(0)V]}, \\quad T_c \\propto M^{-1/2}'
  },

  // ==================== 24. cnd-topo (condensed, level 4) ====================
  {
    id: 'q-cnd-topo-1',
    topicId: 'cnd-topo',
    pillarId: 'condensed',
    level: 4,
    type: 'intuition',
    stem: '在二维电子气低温强磁场下的整数量子霍尔效应（IQHE）中，霍尔电导呈现极其精准的量子化平台 $\\sigma_{xy} = \\nu \\frac{e^2}{h}$（精度高达 $10^{-9}$），几乎不受样品杂质与几何缺陷影响。其深层物理保护机制是？',
    options: [
      '拓扑保护：填充朗道能带在布里渊区上的贝里曲率积分给出整数拓扑不变量（TKNN 陈数 $C \\in \\mathbb{Z}$），只要体能隙不闭合，连续微扰无法改变整数值，并伴随受手性保护的无背散射边缘态',
      '杂质在强磁场下自动被排出样品之外',
      '电子有效质量在磁场中精确变为真空电子质量',
      '强磁场使样品转变成了常规 BCS 超导体'
    ],
    answer: 0,
    hint: '想象甜甜圈的洞的个数（亏格）：只要不撕裂表面（闭合能隙），光滑形变无法改变这个整数。',
    explanation: 'Thouless-Kohmoto-Nightingale-den Nijs (TKNN) 证明霍尔电导 $\\sigma_{xy} = \\frac{e^2}{h}\\sum_n C_n$，其中陈数 $C_n = \\frac{1}{2\\pi}\\int_{\\text{BZ}} \\Omega_n(\\mathbf{k})\\,d^2k$ 必为整数。拓扑非平庸体态与平庸真空界面处必然存在单向手性边缘态，电子无法向后散射，导致纵向电阻为零、霍尔电导高度精准量子化。',
    formulaLatex: '\\sigma_{xy} = \\frac{e^2}{h} C, \\quad C = \\frac{1}{2\\pi}\\int_{\\text{BZ}} \\Omega(\\mathbf{k})\\,d^2k \\in \\mathbb{Z}'
  },
  {
    id: 'q-cnd-topo-2',
    topicId: 'cnd-topo',
    pillarId: 'condensed',
    level: 4,
    type: 'derivation',
    stem: '在三维强拓扑绝缘体（如 $\\text{Bi}_2\\text{Se}_3$）中，体内存在能隙表现为绝缘体，而二维表面上存在受时间反演对称性 $\\mathcal{T}$（$\\mathcal{T}^2 = -1$）保护的无能隙狄拉克表面态，其低能有效哈密顿量为 $H_{\\text{surf}} = \\hbar v_F (k_x \\sigma_y - k_y \\sigma_x)$。该哈密顿量揭示了表面电子自旋与动量之间存在什么锁定关系？',
    options: [
      '自旋始终垂直于表面指向外法线方向',
      '自旋方向与波矢 $\\mathbf{k}$ 平行',
      '自旋-动量锁定（Spin-Momentum Locking）：在表面平面内，自旋期望值始终垂直于动量 $\\mathbf{k}$，从而禁止非磁性杂质引起的 $180^\\circ$ 严格背散射',
      '自旋与动量完全解耦，各自独立旋转'
    ],
    answer: 2,
    hint: '将 $H_{\\text{surf}}$ 写成 $\\hbar v_F (\\hat{\\mathbf{z}} \\times \\mathbf{k})\\cdot\\boldsymbol{\\sigma}$，看看有效“磁场”方向与 $\\mathbf{k}$ 的夹角。',
    explanation: '$H_{\\text{surf}} = \\hbar v_F (\\mathbf{k}\\times\\hat{\\mathbf{z}})\\cdot(-\\boldsymbol{\\sigma})$，本征态自旋方向锁定在垂直于 $\\mathbf{k}$ 的面内切向。要从 $\\mathbf{k}$ 背散射到 $-\\mathbf{k}$ 必须同步翻转自旋，而时间反演对称的非磁性杂质无法翻转自旋（两条时间反演路径相消干涉），故背散射被严格抑制。',
    formulaLatex: 'H_{\\text{surf}} = \\hbar v_F (k_x \\sigma_y - k_y \\sigma_x), \\quad E(\\mathbf{k}) = \\pm \\hbar v_F |\\mathbf{k}|'
  },
  {
    id: 'q-cnd-topo-3',
    topicId: 'cnd-topo',
    pillarId: 'condensed',
    level: 4,
    type: 'modeling',
    stem: '量子霍尔效应给出了自然界中由基本常数决定的冯·克利青电阻量子 $R_K = h / e^2$。已知普朗克常数 $h \\approx 6.626 \\times 10^{-34}\\,\\text{J}\\cdot\\text{s}$，基本电荷 $e \\approx 1.602 \\times 10^{-19}\\,\\text{C}$，估算 $R_K$ 的数值约为？',
    options: [
      '$377\\,\\Omega$',
      '$137\\,\\Omega$',
      '$1.0\\,\\text{M}\\Omega$',
      '$25.8\\,\\text{k}\\Omega$'
    ],
    answer: 3,
    hint: '计算 $6.626 \\times 10^{-34} / (1.602 \\times 10^{-19})^2$，注意分母约 $2.566 \\times 10^{-38}$。',
    explanation: '$R_K = \\frac{h}{e^2} = \\frac{6.626 \\times 10^{-34}}{(1.602 \\times 10^{-19})^2} \\approx 25812.8\\,\\Omega \\approx 25.8\\,\\text{k}\\Omega$。（注：$377\\,\\Omega$ 是真空波阻抗 $Z_0 = \\sqrt{\\mu_0/\\varepsilon_0} = 2\\alpha R_K$，$137$ 是精细结构常数倒数 $\\alpha^{-1}$。）',
    formulaLatex: 'R_K = \\frac{h}{e^2} \\approx 25812.8\\,\\Omega'
  },
  {
    id: 'q-cnd-topo-4',
    topicId: 'cnd-topo',
    pillarId: 'condensed',
    level: 4,
    type: 'pitfall',
    stem: '关于“拓扑绝缘体”与传统朗道相变（如铁磁体、晶体、超导体）的本质区别，下列说法哪项准确？',
    options: [
      '拓扑绝缘体是通过打破晶格平移对称性产生的，具有局域朗道序参量',
      '拓扑绝缘体与普通绝缘体具有完全相同的对称性，无法用任何局域朗道序参量区分；它们属于不同的全局拓扑相，必须由全局波函数几何拓扑不变量（如 $\\mathbb{Z}_2$ 指标或陈数）分类',
      '拓扑绝缘体的体内和表面都是超导体',
      '在拓扑绝缘体中，即使打破时间反演对称性（如掺入磁性杂质），其 $\\mathbb{Z}_2$ 拓扑表面态也绝不会打开能隙'
    ],
    answer: 1,
    hint: '体-边对应（Bulk-Boundary Correspondence）源于全局拓扑不变量而非局域对称破缺；时间反演对称性破缺会怎样影响 $\\mathbb{Z}_2$ 保护？',
    explanation: '拓扑物态超越了朗道对称破缺范式：平庸绝缘体与 $\\mathbb{Z}_2$ 拓扑绝缘体对称性相同，差异在于布里渊区能带波函数的全局拓扑扭结。注意 $\\mathbb{Z}_2$ 拓扑绝缘体依赖时间反演对称性保护，若引入磁性杂质破坏时间反演对称性，表面狄拉克锥就会打开质量能隙（反而可能诱导出量子反常霍尔效应）。',
    formulaLatex: '(-1)^{\\nu} = \\prod_{i \\in \\text{TRIM}} \\delta_i \\in \\{+1, -1\\}'
  },

  // ==================== 25. prt-nuclear (particle, level 2) ====================
  {
    id: 'q-prt-nuclear-1',
    topicId: 'prt-nuclear',
    pillarId: 'particle',
    level: 2,
    type: 'intuition',
    stem: '观察原子核的“比结合能（每核子平均结合能）随质量数 $A$ 变化曲线”：曲线在铁-镍区（$A \\approx 56\\text{--}62$，约 $8.8\\,\\text{MeV}$/核子）达到最高峰，两端（轻核与重核）均较低。这直接解释了？',
    options: [
      '轻核聚变成较重核（向峰顶靠拢）以及重核裂变成中等质量核（向峰顶靠拢）都会使总结合能增大、总质量亏损，从而向外释放巨大核能',
      '只有铀等重核裂变才能释放能量，轻核聚变永远吸收能量',
      '铁-56 是宇宙中结合能最低、最不稳定的原子核',
      '原子核质量等于组成它的所有自由质子和中子质量之和'
    ],
    answer: 0,
    hint: '结合能越大代表核子束缚越紧、体系总能量（质量）越低；系统自发向能量更低状态跃迁时释放差额能量。',
    explanation: '核反应释放能量 $Q = \\Delta B = \\Delta m\\,c^2$。因为铁峰（$^{56}\\text{Fe},\\,^{62}\\text{Ni}$）比结合能最高，轻核聚变（如氘-氚聚变为 $^4\\text{He}$）与重核裂变（如 $^{235}\\text{U}$ 裂变）均朝比结合能更高的方向演化，导致静质量亏损并释放 $\\text{MeV}$ 级核能（比化学能高约百万倍）。',
    formulaLatex: 'B(Z, A) = \\bigl[Z m_p + (A-Z)m_n - M(Z,A)\\bigr]c^2'
  },
  {
    id: 'q-prt-nuclear-2',
    topicId: 'prt-nuclear',
    pillarId: 'particle',
    level: 2,
    type: 'derivation',
    stem: '在受控核聚变最有前景的氘-氚（D-T）反应 $^2_1\\text{H} + {}^3_1\\text{H} \\to {}^4_2\\text{He} + {}^1_0\\text{n} + 17.6\\,\\text{MeV}$ 中，假设反应物初动量近似为零。由动量守恒与能量守恒，生成的中子（$m_n \\approx 1\\,\\text{u}$）与 $\\alpha$ 粒子（$m_\\alpha \\approx 4\\,\\text{u}$）各自带走的动能分别是？',
    options: [
      '各带走一半，即 $8.8\\,\\text{MeV}$ 与 $8.8\\,\\text{MeV}$',
      '中子带走 $3.5\\,\\text{MeV}$，$\\alpha$ 粒子带走 $14.1\\,\\text{MeV}$',
      '中子带走 $14.1\\,\\text{MeV}$（约 $80\\%$），$\\alpha$ 粒子带走 $3.5\\,\\text{MeV}$（约 $20\\%$）',
      '能量全部以 $\\gamma$ 光子形式释放'
    ],
    answer: 2,
    hint: '两产物背向飞出，动量大小相等（$p_n = p_\\alpha$），由 $E_k = p^2/(2m)$ 知动能与质量成反比！',
    explanation: '由动量守恒 $p_n = p_\\alpha$，动能比 $E_n / E_\\alpha = m_\\alpha / m_n \\approx 4 : 1$。因此中子带走 $\\frac{4}{5} \\times 17.6 \\approx 14.1\\,\\text{MeV}$（用于包层产氚发电），而带电 $\\alpha$ 粒子带走 $\\frac{1}{5} \\times 17.6 \\approx 3.5\\,\\text{MeV}$（被磁场约束用于自持加热等离子体）。',
    formulaLatex: '\\frac{E_n}{E_\\alpha} = \\frac{m_\\alpha}{m_n} \\approx 4 \\implies E_n \\approx 14.1\\,\\text{MeV},\\; E_\\alpha \\approx 3.5\\,\\text{MeV}'
  },
  {
    id: 'q-prt-nuclear-3',
    topicId: 'prt-nuclear',
    pillarId: 'particle',
    level: 2,
    type: 'modeling',
    stem: '在托卡马克磁约束聚变装置中，要实现 D-T 等离子体的自持燃烧（点火条件，即 $\\alpha$ 粒子自加热功率克服轫致辐射与输运能量损失），等离子体密度 $n$、离子温度 $T$ 与能量约束时间 $\\tau_E$ 的劳森三乘积（Lawson triple product）在最优温度 $T \\approx 15\\text{--}20\\,\\text{keV}$ 附近需达到的门槛量级为？',
    options: [
      '$n T \\tau_E \\gtrsim 3 \\times 10^{15}\\,\\text{keV}\\cdot\\text{s/m}^3$',
      '$n T \\tau_E \\gtrsim 3 \\times 10^{18}\\,\\text{keV}\\cdot\\text{s/m}^3$',
      '$n T \\tau_E \\gtrsim 3 \\times 10^{27}\\,\\text{keV}\\cdot\\text{s/m}^3$',
      '$n T \\tau_E \\gtrsim 3 \\times 10^{21}\\,\\text{keV}\\cdot\\text{s/m}^3$'
    ],
    answer: 3,
    hint: '典型托卡马克参数：$n \\sim 10^{20}\\,\\text{m}^{-3}$，$T \\sim 15\\,\\text{keV}$，$\\tau_E \\sim 2\\text{--}3\\,\\text{s}$，把三者相乘！',
    explanation: '代入典型聚变堆参数：$n \\approx 10^{20}\\,\\text{m}^{-3}$、$T \\approx 15\\,\\text{keV}$（约 $1.7$ 亿开尔文）、$\\tau_E \\approx 2\\,\\text{s}$，乘积即 $n T \\tau_E \\approx 3 \\times 10^{21}\\,\\text{keV}\\cdot\\text{s/m}^3$。这是衡量全球磁约束与惯性约束聚变进展的黄金标尺。',
    formulaLatex: 'n T \\tau_E \\gtrsim 3 \\times 10^{21}\\,\\text{keV}\\cdot\\text{s/m}^3 \\quad (\\text{D-T Ignition})'
  },
  {
    id: 'q-prt-nuclear-4',
    topicId: 'prt-nuclear',
    pillarId: 'particle',
    level: 2,
    type: 'pitfall',
    stem: '太阳核心温度约为 $1.5 \\times 10^7\\,\\text{K}$，质子的平均热动能仅约 $1.3\\,\\text{keV}$，而两个质子克服库仑静电斥力接触所需的经典势垒高度高达约 $1\\,\\text{MeV}$（高出近千倍）。太阳为何还能稳定进行氢核聚变？',
    options: [
      '因为太阳核心的万有引力把库仑斥力完全抵消了',
      '依靠量子隧穿效应（伽莫夫峰）：麦克斯韦分布高能尾部的质子虽能量远低于库仑势垒顶，仍能以有限概率隧穿势垒进入强核力作用程，且极低的隧穿速率恰好使太阳得以稳定燃烧百亿年而非瞬间爆炸',
      '因为太阳核心实际上是重核裂变反应堆',
      '因为高温下质子失去了电荷'
    ],
    answer: 1,
    hint: '比较 $1.3\\,\\text{keV}$ 与 $1000\\,\\text{keV}$ 的巨大鸿沟，谁能在能量低于势垒时穿透过去？',
    explanation: '伽莫夫（Gamow）首次用量子隧穿破解了恒星能源之谜：麦克斯韦高能尾（随能量指数衰减）与量子隧穿概率（随能量指数增长）的乘积形成狭窄的“伽莫夫峰”。若无量子隧穿，太阳根本点不着；若无库仑势垒压低反应率，太阳会像氢弹一样瞬间炸毁。',
    formulaLatex: 'P_{\\text{tunnel}} \\propto \\exp\\!\\left(-\\sqrt{\\frac{E_G}{E}}\\right), \\quad E_G = 2m_r c^2(\\pi\\alpha Z_1 Z_2)^2'
  },

  // ==================== 26. prt-qft (particle, level 3) ====================
  {
    id: 'q-prt-qft-1',
    topicId: 'prt-qft',
    pillarId: 'particle',
    level: 3,
    type: 'intuition',
    stem: '在量子场论（QFT）的二次量子化框架中，“粒子”与“场”的本体论关系是什么？为什么电子在宇宙各处都具有完全相同的质量与电荷？',
    options: [
      '宇宙中充满遍布时空的量子场（如电子场、电磁场），粒子是相应量子场的分立能量量子激发态（由产生算符 $\\hat{a}_\\mathbf{p}^\\dagger$ 作用在真空态 $|0\\rangle$ 上激发），因此所有电子都是同一电子场的激发而天然全同',
      '粒子是经典硬质小球，场只是粒子密度太高时的流体近似',
      '每个电子都拥有自己独立的一套量子场',
      '量子场论中粒子总数必须永远严格守恒，不能产生或湮灭'
    ],
    answer: 0,
    hint: '结合相对论 $E=mc^2$ 与不确定性原理，高能碰撞可以凭空产生正反粒子对，单粒子薛定谔方程无法描述粒子数变化。',
    explanation: '量子场论将经典场算符化，每种基本粒子对应一种遍布全时空的量子场。电子是电子场 $\\hat{\\psi}(x)$ 的激发量子，光子是电磁场 $\\hat{A}_\\mu(x)$ 的激发量子。这不仅自然描述了粒子的产生与湮灭，还从根本上解释了全同粒子的不可分辨性。',
    formulaLatex: '|\\mathbf{p}\\rangle = \\sqrt{2E_\\mathbf{p}}\\,\\hat{a}_\\mathbf{p}^\\dagger |0\\rangle'
  },
  {
    id: 'q-prt-qft-2',
    topicId: 'prt-qft',
    pillarId: 'particle',
    level: 3,
    type: 'derivation',
    stem: '在费曼路径积分表述中，量子系统从初态构型 $q_i$ 演化到末态构型 $q_f$ 的跃迁概率幅由对所有可能路径（或场构型）求和给出：$K(q_f, t_f; q_i, t_i) = \\int \\mathcal{D}q\\, e^{\\frac{i}{\\hbar}S[q]}$。在经典极限 $\\hbar \\to 0$ 时，为何唯有满足 $\\delta S = 0$ 的经典路径脱颖而出？',
    options: [
      '因为其他路径的振幅模长 $|e^{iS/\\hbar}|$ 自动衰减为零',
      '因为量子力学在 $\\hbar \\to 0$ 时只允许直线路径参与积分',
      '稳相近似（Stationary Phase）：远离平稳作用量路径的相邻路径相位 $S/\\hbar$ 随路径剧烈振荡而相互相消干涉，唯有 $\\delta S = 0$ 附近的路径相位近似一致、发生相长干涉',
      '因为非经典路径对应的作用量 $S$ 都是复数'
    ],
    answer: 2,
    hint: '注意每一条路径的权重模长恒为 $|e^{iS/\\hbar}| = 1$，起决定作用的是相邻路径的相位干涉！',
    explanation: '每条路径贡献的模长完全相等（均为 1），但相位为 $S[q]/\\hbar$。当 $S \\gg \\hbar$ 时，只要 $\\delta S \\neq 0$，微小形变就会使相位旋转成千上万圈导致相邻路径精确抵消；唯有在 $\\delta S = 0$（欧拉-拉格朗日方程）附近相位一阶平稳，路径相长叠加从而涌现出经典最小作用量原理。',
    formulaLatex: '\\langle q_f | e^{-i\\hat{H}T/\\hbar} | q_i \\rangle = \\int \\mathcal{D}q\\, \\exp\\!\\left(\\frac{i}{\\hbar}S[q]\\right)'
  },
  {
    id: 'q-prt-qft-3',
    topicId: 'prt-qft',
    pillarId: 'particle',
    level: 3,
    type: 'modeling',
    stem: '在量子电动力学（QED）微扰论中，每增加一个电磁相互作用顶点，费曼图振幅便乘以电荷 $e$，而截面（概率）则按精细结构常数 $\\alpha = \\frac{e^2}{4\\pi\\varepsilon_0\\hbar c} \\approx \\frac{1}{137}$ 的幂次压低。若某散射过程的树图（最低阶）包含 2 个顶点，则包含 1 个额外虚光子圈图（4 个顶点）的辐射修正相对树图在振幅量级上大约压低多少？',
    options: [
      '压低因子约 $1/2$',
      '压低因子约 $10^{-10}$',
      '与树图同量级，微扰论完全失效',
      '压低因子约 $\\alpha/\\pi \\sim 10^{-3}$（单圈多 2 个顶点，故振幅乘以 $e^2 \\propto \\alpha$）'
    ],
    answer: 3,
    hint: '每个顶点贡献因子 $e$，多 2 个顶点对应 $e^2 \\propto \\alpha \\approx 1/137$，再加上圈积分的几何因子 $1/(4\\pi)$。',
    explanation: '单圈修正比树图多 2 个顶点（一个虚光子两端），故振幅相对压低 $O(\\alpha/\\pi) \\approx 2.3 \\times 10^{-3}$。正是因为 $\\alpha \\ll 1$，QED 微扰展开收敛极佳，电子反常磁矩 $(g-2)/2$ 的理论计算与实验在小数点后 12 位惊人吻合！',
    formulaLatex: '\\alpha = \\frac{e^2}{4\\pi\\varepsilon_0\\hbar c} \\approx \\frac{1}{137.036}, \\quad a_e = \\frac{g-2}{2} = \\frac{\\alpha}{2\\pi} + O(\\alpha^2)'
  },
  {
    id: 'q-prt-qft-4',
    topicId: 'prt-qft',
    pillarId: 'particle',
    level: 3,
    type: 'pitfall',
    stem: '关于费曼图内线所代表的“虚粒子”（如电磁散射中的虚光子），下列哪项物理陈述是严格正确的？',
    options: [
      '虚粒子必须满足能量-动量质壳关系 $p^2 = m^2 c^2$，但在顶点处可以违反四维动量守恒',
      '在费曼图每个顶点处，四维能量-动量严格守恒；虚粒子可以“离壳”（$p_\\mu p^\\mu \\neq m^2 c^2$），它本质上是微扰展开中传播子 $\\frac{i}{p^2 - m^2 + i\\epsilon}$ 的数学图解，而非直接可被探测器捕获的真实渐近态粒子',
      '虚光子只能传递排斥力，不能传递吸引力',
      '单圈费曼图中的动量积分总是天然有限的，无需重整化'
    ],
    answer: 1,
    hint: '检查费曼规则：顶点处有 $(2\\pi)^4\\delta^{(4)}(\\sum p)$ 保证四动量严格守恒，而内线传播子分母 $p^2 - m^2$ 可以非零！',
    explanation: '科普常误称“虚粒子向真空借能量违背能量守恒”，这是不严谨的。在协变微扰论中，每个顶点严格保持能量与动量守恒，但内线虚粒子处于“离壳”状态（$E^2 - p^2 c^2 \\neq m^2 c^4$），它是场传播子在微扰级数中的图解项。',
    formulaLatex: 'D_F(p) = \\frac{i}{p^2 - m^2 + i\\epsilon} \\quad (\\text{off-shell: } p^2 \\neq m^2)'
  },

  // ==================== 27. prt-sm (particle, level 4) ====================
  {
    id: 'q-prt-sm-1',
    topicId: 'prt-sm',
    pillarId: 'particle',
    level: 4,
    type: 'intuition',
    stem: '粒子物理标准模型将强相互作用、弱相互作用与电磁相互作用统一在规范对称群框架下。标准模型的完整局域规范群结构是？',
    options: [
      '$SU(3)_C \\times SU(2)_L \\times U(1)_Y$',
      '$SO(3) \\times U(1)$',
      '$SU(5)$ 单一不可约群',
      '$SU(2)_C \\times SU(3)_L \\times U(1)_Q$'
    ],
    answer: 0,
    hint: '强相互作用对应 3 色 $SU(3)_C$，电弱统一对应左手弱同位旋 $SU(2)_L$ 与弱超荷 $U(1)_Y$。',
    explanation: '标准模型规范群为 $SU(3)_C \\times SU(2)_L \\times U(1)_Y$，共对应 $8 + 3 + 1 = 12$ 个规范玻色子：8 种传递强力的胶子，以及经电弱对称破缺后混合得到的 $W^+, W^-, Z^0$ 玻色子与无质量光子 $\\gamma$。',
    formulaLatex: 'G_{\\text{SM}} = SU(3)_C \\times SU(2)_L \\times U(1)_Y \\xrightarrow{\\text{SSB}} SU(3)_C \\times U(1)_{\\text{em}}'
  },
  {
    id: 'q-prt-sm-2',
    topicId: 'prt-sm',
    pillarId: 'particle',
    level: 4,
    type: 'derivation',
    stem: '在电弱统一理论的希格斯机制中，一个复标量 $SU(2)_L$ 双重态希格斯场 $\\Phi$（含 4 个实自由度）在“墨西哥帽”势能 $V(\\Phi) = -\\mu^2 |\\Phi|^2 + \\lambda |\\Phi|^4$ 下获得非零真空期望值 $v \\approx 246\\,\\text{GeV}$，使 $SU(2)_L \\times U(1)_Y$ 自发破缺为 $U(1)_{\\text{em}}$。这 4 个实标量自由度的最终归宿是？',
    options: [
      '全部变成 4 个可观测的无质量南部-戈德斯通玻色子',
      '全部被胶子吸收',
      '3 个戈德斯通自由度被 $W^+, W^-, Z^0$ 吸收成为它们的纵向极化态从而赋予其质量，剩下 1 个径向激发自由度即 $125\\,\\text{GeV}$ 的希格斯玻色子 $H$，而光子因 $U(1)_{\\text{em}}$ 未破缺保持零质量',
      '2 个赋予光子质量，2 个赋予中微子质量'
    ],
    answer: 2,
    hint: '有几个破缺生成元（$4 - 1 = 3$），就有几个规范玻色子“吃掉”戈德斯通玻色子获得质量！',
    explanation: '$SU(2)_L \\times U(1)_Y$ 有 4 个生成元，破缺后仅剩 1 个未破缺的电磁 $U(1)_{\\text{em}}$（对应无质量光子）。3 个破缺方向对应的戈德斯通模式被 $W^+, W^-, Z^0$ 吸收形成质量（$m_W \\approx 80.4\\,\\text{GeV}, m_Z \\approx 91.2\\,\\text{GeV}$），剩余 1 个实标量即 2012 年 LHC 发现的希格斯玻色子。',
    formulaLatex: 'm_W = \\frac{1}{2}g v, \\quad m_Z = \\frac{1}{2}\\sqrt{g^2 + g\'^2}\\,v, \\quad m_\\gamma = 0'
  },
  {
    id: 'q-prt-sm-3',
    topicId: 'prt-sm',
    pillarId: 'particle',
    level: 4,
    type: 'modeling',
    stem: '量子色动力学（QCD，非阿贝尔 $SU(3)_C$ 规范理论）与量子电动力学（QED，阿贝尔 $U(1)$ 理论）在耦合常数随能量标度跑动（重整化群 $\\beta$ 函数）上截然相反。QCD 最核心的两个标志性动力学特征是？',
    options: [
      '高能下强耦合发散，低能下完全自由',
      '耦合常数在所有能标下恒为精确常数',
      '强相互作用力程无限长，遵循经典 $1/r^2$ 库仑定律',
      '高能短距离下“渐近自由”（$\\alpha_s(Q^2) \\to 0$，夸克近乎自由运动）与低能长距离下“色禁闭”（$\\alpha_s$ 剧增，无法分离出孤立的自由夸克或胶子）'
    ],
    answer: 3,
    hint: '胶子自身携带色荷并相互作用，产生“反屏蔽”效应，与 QED 的真空极化屏蔽效应符号相反。',
    explanation: '由于非阿贝尔胶子自相互作用引起的反屏蔽效应压倒了夸克圈屏蔽效应，QCD 的 $\\beta$ 函数为负：高能（如 LHC 深度非弹性散射）下 $\\alpha_s$ 变小呈现渐近自由；低能长距离下色电场压缩成通量管，势能随距离线性增长（$V \\sim \\sigma r$），导致色禁闭。',
    formulaLatex: '\\alpha_s(Q^2) \\approx \\frac{12\\pi}{(33 - 2n_f)\\ln(Q^2/\\Lambda_{\\text{QCD}}^2)}'
  },
  {
    id: 'q-prt-sm-4',
    topicId: 'prt-sm',
    pillarId: 'particle',
    level: 4,
    type: 'pitfall',
    stem: '大众科普常说“希格斯场赋予了宇宙中万物的全部质量”。如果我们仔细核查一个质子（约 $938\\,\\text{MeV}/c^2$）的质量组成，构成它的三个价夸克（$u, u, d$）由希格斯机制获得的裸质量总和却只有约 $9\\,\\text{MeV}/c^2$（仅占约 $1\\%$）。那么质子（以及我们身体）其余约 $99\\%$ 的质量真正来自哪里？',
    options: [
      '来自质子内部电子的静质量',
      '来自量子色动力学（QCD）强相互作用的束缚能——即质子内部剧烈运动的夸克动能与胶子场能量，通过爱因斯坦质能关系 $m = E/c^2$ 表现为宏观静止质量',
      '来自引力场自身的势能',
      '说明质子其实不是由夸克构成的'
    ],
    answer: 1,
    hint: '比较 $m_u \\approx 2.2\\,\\text{MeV}, m_d \\approx 4.7\\,\\text{MeV}$ 与 $m_p \\approx 938\\,\\text{MeV}$ 之间的百倍差距！',
    explanation: '希格斯机制赋予了基本费米子（夸克、电子等）和 $W/Z$ 玻色子的静质量，但组成普通物质的核子（质子、中子）质量中约 $99\\%$ 源于强相互作用 QCD 的动力学能量（夸克动能 + 胶子场能 + 迹反常）。这才是 $E=mc^2$ 在日常物质中最壮观的体现。',
    formulaLatex: 'm_p \\approx 938\\,\\text{MeV}/c^2 \\gg 2m_u + m_d \\approx 9\\,\\text{MeV}/c^2'
  },

  // ==================== 28. prt-sym (particle, level 4) ====================
  {
    id: 'q-prt-sym-1',
    topicId: 'prt-sym',
    pillarId: 'particle',
    level: 4,
    type: 'intuition',
    stem: '1956 年李政道与杨振宁提出弱相互作用中宇称（空间反演 $P$）可能不守恒，随后吴健雄团队通过极低温强磁场极化的 $^{60}\\text{Co}$ 原子核 $\\beta$ 衰变实验一举证实。该实验观测到的决定性不对称现象是？',
    options: [
      '衰变放出的电子压倒性地倾向于沿与 $^{60}\\text{Co}$ 核自旋 $\\mathbf{J}$ 相反的方向射出（$\\langle \\mathbf{J}\\cdot\\mathbf{p}_e \\rangle \\neq 0$），镜像世界中的物理规律与真实世界并不等价',
      '电子与中微子能量之和不等于衰变释放总能量',
      '衰变半衰期在极低温下缩短了一半',
      '$^{60}\\text{Co}$ 核自旋在磁场中拒绝极化'
    ],
    answer: 0,
    hint: '空间反演 $P$ 下，真矢量动量 $\\mathbf{p} \\to -\\mathbf{p}$，而赝矢量自旋 $\\mathbf{J} \\to +\\mathbf{J}$，故标量积 $\\mathbf{J}\\cdot\\mathbf{p}$ 是赝标量！',
    explanation: '在镜像反演 $P$ 下，核自旋 $\\mathbf{J}$ 方向不变而电子动量 $\\mathbf{p}_e$ 反向，因此赝标量 $\\mathbf{J}\\cdot\\mathbf{p}_e$ 变号。吴健雄测得电子强烈偏好与自旋反平行发射，直接宣告了弱相互作用最大程度破坏宇称对称性（只耦合左手费米子）。',
    formulaLatex: 'P: \\; \\mathbf{J}\\cdot\\mathbf{p}_e \\longrightarrow -\\mathbf{J}\\cdot\\mathbf{p}_e \\neq 0'
  },
  {
    id: 'q-prt-sym-2',
    topicId: 'prt-sym',
    pillarId: 'particle',
    level: 4,
    type: 'derivation',
    stem: '根据量子场论中极其普适的 CPT 定理：任何满足局域性、洛伦兹不变性与幺正性（厄米哈密顿量）的量子场论，在电荷共轭 $C$、宇称反演 $P$ 与时间反演 $T$ 的联合变换下必然严格不变。由 CPT 守恒直接推导出的一条铁律是？',
    options: [
      '任何粒子的电荷必须等于零',
      '强、弱、电磁相互作用中 $C$、$P$、$T$ 必须各自单独严格守恒',
      '任何粒子与其对应的反粒子必须具有严格相同的静质量与相同的平均寿命，且电荷与磁矩大小相等、符号相反',
      '反粒子的质量必须是负值'
    ],
    answer: 2,
    hint: '考虑 CPT 算符作用在单粒子态上会将其变为反粒子态，同时与哈密顿量对易 $[\\Theta_{\\text{CPT}}, H] = 0$。',
    explanation: '由于 $[\\Theta_{\\text{CPT}}, H] = 0$，粒子与反粒子处于同一能量本征值与衰变宽度，因此 $m_{\\text{particle}} = m_{\\text{antiparticle}}$、$\\tau_{\\text{particle}} = \\tau_{\\text{antiparticle}}$。此外，既然中性 K 介子与 B 介子实验中已发现 $CP$ 破缺，CPT 守恒便必然意味着时间反演 $T$ 对称性也在微观弱作用中破缺。',
    formulaLatex: '[\\Theta_{\\text{CPT}}, \\hat{H}] = 0 \\implies m_X = m_{\\bar{X}}, \\quad \\tau_X = \\tau_{\\bar{X}}'
  },
  {
    id: 'q-prt-sym-3',
    topicId: 'prt-sym',
    pillarId: 'particle',
    level: 4,
    type: 'modeling',
    stem: '宇宙大爆炸初期按理应产生等量的物质与反物质，但如今可观测宇宙几乎完全由正物质构成（重子不对称性）。萨哈罗夫（Sakharov）在 1967 年提出了动力学产生宇宙重子不对称性必须同时满足的三大条件，它们是？',
    options: [
      '仅需能量不守恒与引力排斥即可',
      '仅需电荷不守恒与超光速膨胀',
      '仅需强相互作用破坏宇称与暗能量主导',
      '重子数（$B$）不守恒、$C$ 与 $CP$ 对称性破缺、以及偏离热力学平衡态'
    ],
    answer: 3,
    hint: '若 $B$ 守恒则净重子数恒为零；若 $CP$ 守恒则正反粒子产率相同；若处于热平衡则正逆反应抵消且 CPT 保证正反粒子数相等。',
    explanation: '萨哈罗夫三判据缺一不可：(1) 存在破坏重子数 $B$ 的相互作用；(2) $C$ 与 $CP$ 破坏以区分正反物质速率；(3) 脱离热平衡（否则平衡态由质量相同的正反粒子玻尔兹曼因子决定，净重子数归零）。标准模型中的 CKM 矩阵 $CP$ 破缺量比观测所需小约 10 个量级，正是探索超出标准模型新物理（BSM）的核心动力之一。',
    formulaLatex: '\\eta_B = \\frac{n_B - n_{\\bar{B}}}{n_\\gamma} \\approx 6.1 \\times 10^{-10}'
  },
  {
    id: 'q-prt-sym-4',
    topicId: 'prt-sym',
    pillarId: 'particle',
    level: 4,
    type: 'pitfall',
    stem: '中微子振荡实验（超级神冈、SNO、大亚湾等）观测到太阳与大气中微子在飞行过程中会在电子、$\\mu$、$\\tau$ 三种味之间周期性转换。这一发现对最初版标准模型造成的直接冲击是？',
    options: [
      '证明中微子运动速度严格超过真空光速 $c$',
      '证明至少有两种中微子具有非零静质量（且质量本征态与弱作用味本征态通过 PMNS 矩阵混合），这直接超越了最初假定中微子严格无质量的极简标准模型',
      '证明轻子电荷不再守恒',
      '证明中微子带有微弱正电荷'
    ],
    answer: 1,
    hint: '两味中微子振荡概率 $P(\\nu_\\alpha \\to \\nu_\\beta) = \\sin^2(2\\theta)\\sin^2\\!\\left(\\frac{\\Delta m^2 L}{4E}\\right)$，如果质量都为零会怎样？',
    explanation: '中微子振荡相位正比于质量平方差 $\\Delta m_{ij}^2 = m_i^2 - m_j^2$。若所有中微子静质量均为零，振荡概率恒为零。因此中微子振荡是迄今实验室中确凿证实的超出原始标准模型的新物理证据（也引出了狄拉克质量与马约拉纳质量的深层追问）。',
    formulaLatex: 'P(\\nu_\\alpha \\to \\nu_\\beta) = \\sin^2(2\\theta)\\sin^2\\!\\left(\\frac{\\Delta m^2 c^3 L}{4\\hbar E}\\right)'
  },

  // ==================== 29. ast-fluid (astrophysics, level 2) ====================
  {
    id: 'q-ast-fluid-1',
    topicId: 'ast-fluid',
    pillarId: 'astrophysics',
    level: 2,
    type: 'intuition',
    stem: '在不可压缩黏性流体动力学中，雷诺数定义为 $Re = \\frac{\\rho v L}{\\mu} = \\frac{v L}{\\nu}$。雷诺数的核心物理意义是？',
    options: [
      '流体惯性力与黏性力的量级之比：低 $Re$ 下黏性主导呈平滑层流，高 $Re$ 下惯性非线性项主导易失稳转捩为湍流',
      '流体流速与当地声速之比',
      '流体浮力与重力的比值',
      '流体静压与动压的比值'
    ],
    answer: 0,
    hint: '对比纳维-斯托克斯方程中对流惯性项 $\\rho(\\mathbf{v}\\cdot\\nabla)\\mathbf{v} \\sim \\rho v^2/L$ 与黏性耗散项 $\\mu\\nabla^2\\mathbf{v} \\sim \\mu v/L^2$ 的比值。',
    explanation: '将纳维-斯托克斯方程无量纲化后，惯性项与黏性项之比正是 $Re = \\frac{\\rho v^2/L}{\\mu v/L^2} = \\frac{\\rho v L}{\\mu}$。（注：流速与声速之比是马赫数 $Ma$。）低 $Re$ 如细菌在水中游泳（$Re \\sim 10^{-5}$），高 $Re$ 如民航客机机翼（$Re \\sim 10^7$）。',
    formulaLatex: 'Re = \\frac{\\rho v L}{\\mu} = \\frac{\\text{Inertial force}}{\\text{Viscous force}}'
  },
  {
    id: 'q-ast-fluid-2',
    topicId: 'ast-fluid',
    pillarId: 'astrophysics',
    level: 2,
    type: 'derivation',
    stem: '一根水平放置的理想不可压缩流体（密度 $\\rho$）文丘里细管，粗管截面积为 $A_1$、流速为 $v_1$、静压为 $P_1$；细喉处截面积缩小为 $A_2 = A_1 / 2$。由连续性方程与伯努利方程可求得喉部静压降 $\\Delta P = P_1 - P_2$ 为？',
    options: [
      '$\\frac{1}{2}\\rho v_1^2$',
      '$\\rho v_1^2$',
      '$\\frac{3}{2}\\rho v_1^2$',
      '$2\\rho v_1^2$'
    ],
    answer: 2,
    hint: '由 $A_1 v_1 = A_2 v_2$ 得 $v_2 = 2v_1$，再代入 $P_1 + \\frac{1}{2}\\rho v_1^2 = P_2 + \\frac{1}{2}\\rho v_2^2$。',
    explanation: '不可压缩连续性方程给出 $v_2 = (A_1/A_2)v_1 = 2v_1$。代入水平伯努利方程：$P_1 - P_2 = \\frac{1}{2}\\rho(v_2^2 - v_1^2) = \\frac{1}{2}\\rho(4v_1^2 - v_1^2) = \\frac{3}{2}\\rho v_1^2$。',
    formulaLatex: 'P_1 + \\frac{1}{2}\\rho v_1^2 = P_2 + \\frac{1}{2}\\rho v_2^2 \\implies \\Delta P = \\frac{3}{2}\\rho v_1^2'
  },
  {
    id: 'q-ast-fluid-3',
    topicId: 'ast-fluid',
    pillarId: 'astrophysics',
    level: 2,
    type: 'modeling',
    stem: '根据柯尔莫哥洛夫（Kolmogorov）1941 年各向同性充分发展湍流理论，大尺度注入的能量以恒定耗散率 $\\varepsilon$（量纲 $\\text{m}^2/\\text{s}^3$）向小尺度无损级联传递。仅通过量纲分析，惯性区湍流能谱 $E(k)$（量纲 $\\text{m}^3/\\text{s}^2$）随波数 $k$（量纲 $\\text{m}^{-1}$）满足著名的标度律为？',
    options: [
      '$E(k) \\propto \\varepsilon^{1/2} k^{-2}$',
      '$E(k) \\propto \\varepsilon k^{-3}$',
      '$E(k) \\propto \\varepsilon^{1/3} k^{-1}$',
      '$E(k) \\propto \\varepsilon^{2/3} k^{-5/3}$'
    ],
    answer: 3,
    hint: '设 $E(k) \\sim \\varepsilon^a k^b$，对比时间量纲 $[T^{-2}] = [T^{-3a}]$ 立得 $a = 2/3$，再对比长度量纲 $[L^3] = [L^{2a - b}]$。',
    explanation: '由时间量纲 $-3a = -2 \\implies a = 2/3$；由长度量纲 $2a - b = 3 \\implies b = \\frac{4}{3} - 3 = -\\frac{5}{3}$。因此得到流力学中最著名的柯尔莫哥洛夫 $-5/3$ 律：$E(k) = C_K \\varepsilon^{2/3} k^{-5/3}$，从风洞实验到星际分子云湍流均高度吻合。',
    formulaLatex: 'E(k) = C_K \\varepsilon^{2/3} k^{-5/3}'
  },
  {
    id: 'q-ast-fluid-4',
    topicId: 'ast-fluid',
    pillarId: 'astrophysics',
    level: 2,
    type: 'pitfall',
    stem: '关于飞机机翼产生升力的常见误解——“等时谬误”（声称机翼前缘分开的上下两团空气必须同时到达后缘，因上表面路程长所以流速快），为何被空气动力学彻底否定？机翼升力的真实物理图像是？',
    options: [
      '“等时谬误”完全正确，它是所有对称机翼倒飞的物理基础',
      '上下气流根本不需要同时到达后缘（实际上表面气流早于下表面到达）；升力源于翼型攻角与黏性后缘库塔条件共同建立的环量 $\\Gamma$（库塔-茹科夫斯基定理 $L\' = \\rho v_\\infty \\Gamma$），等价于机翼将气流向下偏转（牛顿第三定律）并伴随上表面加速低压、下表面减速高压',
      '机翼升力完全来自空气的阿基米德静浮力',
      '伯努利方程对飞机升力毫无关系，升力与机翼上下压差无关'
    ],
    answer: 1,
    hint: '想想平板机翼或对称翼型为何只要有正攻角就能倒飞！“等时假说”完全无法解释倒飞。',
    explanation: '风洞烟线实验清晰显示上表面气流远早于下表面到达后缘。黏性边界层在尖锐后缘施加库塔条件，迫使流场围绕机翼建立净环量 $\\Gamma$，从而在宏观上把来流向下偏折，并在翼面形成上低压、下高压的压差积分（伯努利效应与牛顿动量反冲是同一流场的两种等价视角）。',
    formulaLatex: 'L\' = \\rho v_\\infty \\Gamma \\quad (\\text{Kutta-Joukowski Theorem})'
  },

  // ==================== 30. ast-stellar (astrophysics, level 3) ====================
  {
    id: 'q-ast-stellar-1',
    topicId: 'ast-stellar',
    pillarId: 'astrophysics',
    level: 3,
    type: 'intuition',
    stem: '像太阳这样的中小质量恒星耗尽核燃料后，外层抛射为行星状星云，致密核心演化为白矮星。白矮星内部早已停止核聚变并逐渐冷却，它不再继续在自身万有引力下坍缩，依靠的是什么压强？',
    options: [
      '量子力学泡利不相容原理导致的电子简并压（即使温度趋于绝对零度依然存在）',
      '核聚变产生的高温理想气体热压强',
      '星体高速自转产生的离心力',
      '强磁场提供的磁压强'
    ],
    answer: 0,
    hint: '白矮星密度高达 $10^9\\,\\text{kg/m}^3$，电子被极度压缩到相空间极小体积中，泡利不相容原理迫使其具有巨大的费米动量。',
    explanation: '电子是费米子，泡利不相容原理禁止两个电子占据同一量子态。在白矮星超高密度下，电子被迫填充到极高的费米能级，产生与温度几乎无关的巨大电子简并压，成功抗衡万有引力。',
    formulaLatex: 'P_e \\propto \\frac{\\hbar^2}{m_e} n_e^{5/3} \\;(\\text{non-rel.}), \\quad P_e \\propto \\hbar c\\, n_e^{4/3} \\;(\\text{ultra-rel.})'
  },
  {
    id: 'q-ast-stellar-2',
    topicId: 'ast-stellar',
    pillarId: 'astrophysics',
    level: 3,
    type: 'derivation',
    stem: '白矮星质量存在著名的钱德拉塞卡极限（$M_{\\text{Ch}} \\approx 1.44 M_\\odot$）。当白矮星质量逼近该极限时，电子费米动量达到极端相对论区，状态方程从非相对论的 $P \\propto \\rho^{5/3}$ 变软为极端相对论的 $P \\propto \\rho^{4/3}$。结合静力平衡标度律 $P_{\\text{grav}} \\sim \\frac{GM^2}{R^4} \\propto M^{2/3}\\rho^{4/3}$，为何这会导致质量上限？',
    options: [
      '因为极端相对论下电子静质量变为无穷大',
      '因为电子简并压在相对论下突然变为负压',
      '当电子简并压变为 $P_e \\propto \\rho^{4/3}$ 时，它与引力压强 $P_{\\text{grav}} \\propto M^{2/3}\\rho^{4/3}$ 具有完全相同的密度幂次！半径 $R$ 从平衡方程中消去，一旦 $M > M_{\\text{Ch}}$，引力压强在任何半径下都压倒简并压，引发不可逆坍缩',
      '因为白矮星半径会随质量增加而无限膨胀'
    ],
    answer: 2,
    hint: '比较总能量 $E(R) = E_{\\text{deg}} + E_{\\text{grav}} \\sim \\frac{A M^{4/3}}{R} - \\frac{B G M^2}{R}$ 中关于 $1/R$ 的系数符号！',
    explanation: '非相对论时 $E(R) \\sim \\frac{c_1}{R^2} - \\frac{c_2}{R}$ 总存在稳定极小半径（且 $R \\propto M^{-1/3}$，越重越小）。进入极端相对论区后，$E(R) \\sim \\frac{a M^{4/3} - b G M^2}{R}$，一旦 $M$ 超过临界值 $M_{\\text{Ch}} \\sim (\\hbar c/G)^{3/2} m_p^{-2} \\approx 1.44 M_\\odot$，能量随 $R \\to 0$ 无下界下降，星体必然坍缩（触发 Ia 型超新星爆发或坍缩为中子星）。',
    formulaLatex: 'M_{\\text{Ch}} \\sim \\left(\\frac{\\hbar c}{G}\\right)^{3/2}\\frac{1}{m_p^2} \\approx 1.44\\,M_\\odot'
  },
  {
    id: 'q-ast-stellar-3',
    topicId: 'ast-stellar',
    pillarId: 'astrophysics',
    level: 3,
    type: 'modeling',
    stem: '根据恒星物理中的维里定理（Virial Theorem），对于以非相对论理想气体为主的自引力束缚恒星，其总热动能 $K$ 与总引力势能 $U$（负值）满足 $2K + U = 0$，总能量 $E = K + U = -K = \\frac{1}{2}U$。由此推得恒星的等效热容 $C = dE/dT$ 为负值！这意味着一颗停止核聚变的引力收缩原恒星向外辐射能量（$dE < 0$）时，其核心温度将如何变化？',
    options: [
      '核心温度迅速下降至绝对零度',
      '核心温度严格保持恒定',
      '恒星会立即膨胀冷却',
      '恒星收缩释放的引力势能一半向外辐射、一半转化为内能，反而导致核心温度升高（$dK = -dE > 0$）'
    ],
    answer: 3,
    hint: '由 $E = -K$，当向外辐射失去总能量（$\\Delta E < 0$）时，$\\Delta K = -\\Delta E$ 是正还是负？',
    explanation: '自引力系统具有负热容：辐射失能使 $\\Delta E < 0$，由维里定理 $\\Delta U = 2\\Delta E < 0$（星体收缩），同时 $\\Delta K = -\\Delta E > 0$（内部升温）。正是这种负热容机制使主序星核聚变拥有天然的负反馈恒温器，避免恒星轻易失控。',
    formulaLatex: '2K + U = 0 \\implies E = K + U = -K = \\frac{1}{2}U'
  },
  {
    id: 'q-ast-stellar-4',
    topicId: 'ast-stellar',
    pillarId: 'astrophysics',
    level: 3,
    type: 'pitfall',
    stem: '既然白矮星由电子简并压支撑、中子星由中子简并压与强核力排斥支撑，为什么天体物理学预言白矮星的半径会随着质量增加而“变小”（$R \\propto M^{-1/3}$），且同样质量的中子星半径比白矮星小了约 500 倍（仅约 $10\\,\\text{km}$）？',
    options: [
      '这是错误直觉，质量越大的白矮星体积必然越大',
      '质量增大使引力按 $M^2$ 剧增，白矮星必须剧烈收缩以抬高电子费米动量和简并压；而中子星中提供简并压的粒子质量从电子 $m_e$ 换成了重约 $1836$ 倍的中子 $m_n$，由非相对论简并星半径标度 $R \\propto \\frac{\\hbar^2}{G m_{\\text{deg}} m_p^{5/3}} M^{-1/3}$ 可知，半径缩小约千倍量级至 $\\sim 10\\,\\text{km}$',
      '因为中子星是由纯铁原子构成的固体球',
      '因为白矮星表面温度比中子星高得多'
    ],
    answer: 1,
    hint: '观察简并压公式 $P \\propto \\frac{\\hbar^2}{m} n^{5/3}$ 分母中的粒子质量 $m$：粒子越重，达到同样压强所需的密度就越高！',
    explanation: '非相对论简并星半径 $R \\propto 1/(m_{\\text{deg}} M^{1/3})$。质量越大引力越强，反而把星体压得更小；将电子质量 $m_e$ 换成中子质量 $m_n \\approx 1836 m_e$ 后，平衡半径从地球尺寸（$\\sim 6000\\,\\text{km}$）骤缩至城市尺寸（$\\sim 10\\,\\text{km}$）。',
    formulaLatex: 'R \\propto \\frac{\\hbar^2}{G\\, m_{\\text{deg}}\\, m_p^{5/3}\\, M^{1/3}}'
  },

  // ==================== 31. ast-cosmo (astrophysics, level 3) ====================
  {
    id: 'q-ast-cosmo-1',
    topicId: 'ast-cosmo',
    pillarId: 'astrophysics',
    level: 3,
    type: 'intuition',
    stem: '宇宙微波背景辐射（CMB）是宇宙大爆炸后约 38 万年（红移 $z \\approx 1100$，复合时期质子与电子结合成中性氢使宇宙变透明）遗留的“最后散射面”余晖。如今测得 CMB 是全天高度各向同性（温度涨落仅 $\\Delta T/T \\sim 10^{-5}$）的极完美黑体谱，其现今等效温度约为？',
    options: [
      '$2.725\\,\\text{K}$',
      '$3000\\,\\text{K}$',
      '$300\\,\\text{K}$',
      '$0.001\\,\\text{K}$'
    ],
    answer: 0,
    hint: '复合时期温度约 $3000\\,\\text{K}$，此后宇宙尺度因子膨胀了约 $1100$ 倍，光子波长拉长、黑体温度按 $T \\propto 1/a$ 冷却。',
    explanation: '宇宙膨胀使光子波长按 $\\lambda \\propto a(t)$ 拉伸，普朗克黑体谱形状严格保持，而温度按 $T(z) = T_0(1+z)$ 下降。$3000\\,\\text{K} / 1100 \\approx 2.725\\,\\text{K}$，COBE 与 Planck 卫星测得其为自然界迄今最完美的黑体辐射谱。',
    formulaLatex: 'T(z) = T_0 (1 + z), \\quad T_0 \\approx 2.725\\,\\text{K}'
  },
  {
    id: 'q-ast-cosmo-2',
    topicId: 'ast-cosmo',
    pillarId: 'astrophysics',
    level: 3,
    type: 'derivation',
    stem: '在广义相对论均匀各向同性宇宙学（FLRW 度规）中，宇宙尺度因子 $a(t)$ 的加速度满足第二弗里德曼方程 $\\frac{\\ddot{a}}{a} = -\\frac{4\\pi G}{3}\\left(\\rho + \\frac{3P}{c^2}\\right)$。若要驱动宇宙实现“加速膨胀”（$\\ddot{a} > 0$），暗能量或暴胀场的状态方程参数 $w = P/(\\rho c^2)$ 必须满足什么条件？',
    options: [
      '$w > 0$',
      '$w = +1/3$',
      '$w < -\\frac{1}{3}$（宇宙学常数 $\\Lambda$ 恰好对应 $w = -1$）',
      '$w = 0$'
    ],
    answer: 2,
    hint: '令 $\\rho + 3P/c^2 = \\rho(1 + 3w) < 0$，直接解出 $w$ 的不等式！',
    explanation: '在广义相对论中，压强 $P$ 同样是引力源（$\\rho + 3P/c^2$ 为有效引力质量密度）。要使 $\\ddot{a} > 0$，必须满足 $1 + 3w < 0 \\implies w < -1/3$，即具有足够强的负压强。真空能（宇宙学常数 $\\Lambda$）满足 $P = -\\rho c^2$（$w = -1$），驱动宇宙加速膨胀。',
    formulaLatex: '\\frac{\\ddot{a}}{a} = -\\frac{4\\pi G}{3}\\rho(1 + 3w) > 0 \\iff w < -\\frac{1}{3}'
  },
  {
    id: 'q-ast-cosmo-3',
    topicId: 'ast-cosmo',
    pillarId: 'astrophysics',
    level: 3,
    type: 'modeling',
    stem: '随着宇宙尺度因子 $a(t)$ 不断膨胀，宇宙中三类主要能量组分——非相对论物质（含暗物质与重子，尘埃 $w=0$）、相对论辐射（光子与无质量中微子，$w=1/3$）以及宇宙学常数暗能量（$w=-1$）的能量密度 $\\rho(a)$ 随 $a$ 的稀释标度律依次是？',
    options: [
      '三者全部按 $a^{-3}$ 稀释',
      '物质 $\\propto a^{-4}$，辐射 $\\propto a^{-3}$，暗能量 $\\propto a^{-2}$',
      '物质 $\\propto a^{-2}$，辐射 $\\propto a^{-3}$，暗能量 $\\propto a^{-1}$',
      '物质 $\\propto a^{-3}$（体积稀释），辐射 $\\propto a^{-4}$（体积稀释叠加红移能量衰减），暗能量 $\\propto a^{0} = \\text{const}$'
    ],
    answer: 3,
    hint: '由流体连续性方程 $\\dot{\\rho} + 3H(\\rho + P/c^2) = 0$ 可解得 $\\rho \\propto a^{-3(1+w)}$。',
    explanation: '代入 $\\rho \\propto a^{-3(1+w)}$：物质 $w=0 \\implies \\rho_m \\propto a^{-3}$；辐射 $w=1/3 \\implies \\rho_r \\propto a^{-4}$（数密度降 $a^{-3}$，每个光子能量还因红移降 $a^{-1}$）；暗能量 $w=-1 \\implies \\rho_\\Lambda = \\text{const}$。因此宇宙自然依次经历辐射主导、物质主导、最终进入暗能量主导时代。',
    formulaLatex: '\\rho_r \\propto a^{-4}, \\quad \\rho_m \\propto a^{-3}, \\quad \\rho_\\Lambda \\propto a^{0}'
  },
  {
    id: 'q-ast-cosmo-4',
    topicId: 'ast-cosmo',
    pillarId: 'astrophysics',
    level: 3,
    type: 'pitfall',
    stem: '哈勃定律 $v = H_0 d$ 表明，距离超过哈勃半径 $d_H = c/H_0 \\approx 144$ 亿光年的遥远星系，其空间退行速度超过真空光速 $c$（现今可观测宇宙边缘半径约 $465$ 亿光年）。这是否违背了狭义相对论“任何物体速度不能超过光速”的法则？',
    options: [
      '是的，这说明狭义相对论在大尺度宇宙学中完全错误',
      '不违背！狭义相对论的光速上限限制的是物体“在局域惯性系中穿越空间”的运动速度；而宇宙学退行速度是时空度规本身随尺度因子 $a(t)$ 的膨胀，星系在其局域空间中几乎静止，没有任何信息或粒子超光速超越局域光子',
      '不违背，因为宇宙中根本不存在距离超过 $138$ 亿光年的星系',
      '是的，因此天文学家修正了哈勃定律使其永远小于 $c$'
    ],
    answer: 1,
    hint: '区分“在空间中穿行的本动速度”与“空间度规本身拉伸产生的坐标退行速度”。',
    explanation: '广义相对论仅要求任何局域惯性系中物质运动位于局域光锥之内（$v_{\\text{pec}} < c$）。宇宙膨胀是空间度规 $a(t)$ 的拉伸，遥远星系退行速度 $\\dot{d} = H d > c$ 并不构成局域超光速运动，且我们依然能接收到历史上曾处于超光速退行区的遥远星系发出的光。',
    formulaLatex: 'H^2 = \\left(\\frac{\\dot{a}}{a}\\right)^2 = \\frac{8\\pi G}{3}\\rho - \\frac{kc^2}{a^2} + \\frac{\\Lambda c^2}{3}'
  },

  // ==================== 32. ast-plasma (astrophysics, level 4) ====================
  {
    id: 'q-ast-plasma-1',
    topicId: 'ast-plasma',
    pillarId: 'astrophysics',
    level: 4,
    type: 'intuition',
    stem: '在理想磁流体力学（Ideal MHD，电导率 $\\sigma \\to \\infty$，满足 $\\mathbf{E} + \\mathbf{v}\\times\\mathbf{B} = \\mathbf{0}$）中，阿尔文定理（Alfvén\'s theorem）揭示了高温高导等离子体与磁场之间著名的“磁冻结效应”（Frozen-in flux）。其直观物理图像是？',
    options: [
      '磁力线仿佛被“冻结”在导电流体元上随等离子体一同运动、拉伸与扭曲，穿过任意随流体运动的闭合回路的磁通量 $\\Phi_B$ 严格守恒',
      '磁场被完全排出等离子体之外，类似超导迈斯纳效应',
      '等离子体只能垂直于磁力线自由滑行而不能沿磁力线运动',
      '磁力线在理想等离子体中会瞬间自发断裂重联'
    ],
    answer: 0,
    hint: '将 $\\mathbf{E} = -\\mathbf{v}\\times\\mathbf{B}$ 代入法拉第电磁感应定律，得到磁感应方程 $\\frac{\\partial\\mathbf{B}}{\\partial t} = \\nabla\\times(\\mathbf{v}\\times\\mathbf{B})$。',
    explanation: '理想 MHD 中磁扩散项 $\\eta\\nabla^2\\mathbf{B}$ 为零，磁通量随流导数 $\\frac{d}{dt}\\int_S \\mathbf{B}\\cdot d\\mathbf{S} = 0$。磁力线与流体元绑定在一起（太阳日珥、太阳风携带行星际磁场均源于此）；唯有在有限电阻薄电流片处磁冻结被打破，才发生剧烈释放磁能的“磁重联”（太阳耀斑机制）。',
    formulaLatex: '\\frac{\\partial \\mathbf{B}}{\\partial t} = \\nabla\\times(\\mathbf{v}\\times\\mathbf{B}), \\quad \\frac{d\\Phi_B}{dt} = 0'
  },
  {
    id: 'q-ast-plasma-2',
    topicId: 'ast-plasma',
    pillarId: 'astrophysics',
    level: 4,
    type: 'derivation',
    stem: '由于磁力线兼具磁张力 $B^2/\\mu_0$（类似绷紧的琴弦），当磁化等离子体（质量密度 $\\rho$，背景磁场 $B_0$）受到横向扰动时，会沿磁力线传播一种横波——阿尔文波（Alfvén wave）。类比弦波波速 $\\sqrt{T/\\mu_{\\text{line}}}$，阿尔文波的传播速度 $v_A$ 为？',
    options: [
      '$v_A = \\frac{B_0^2}{\\mu_0\\rho}$',
      '$v_A = \\sqrt{\\frac{\\mu_0 B_0}{\\rho}}$',
      '$v_A = \\frac{B_0}{\\sqrt{\\mu_0\\rho}}$',
      '$v_A = \\sqrt{\\frac{\\gamma P}{\\rho}}$'
    ],
    answer: 2,
    hint: '将单位面积磁张力 $B_0^2/\\mu_0$ 除以体质量密度 $\\rho$ 后开平方，并检验量纲是否为速度！',
    explanation: '磁张力密度为 $B_0^2/\\mu_0$（与压强同量纲 $\\text{N/m}^2$），除以质量密度 $\\rho$（$\\text{kg/m}^3$）得 $[\\text{m}^2/\\text{s}^2]$，开平方即得阿尔文波速 $v_A = \\frac{B_0}{\\sqrt{\\mu_0\\rho}}$。（注：$\\sqrt{\\gamma P/\\rho}$ 是普通声速 $c_s$。）阿尔文因此项发现荣获 1970 年诺贝尔物理学奖。',
    formulaLatex: 'v_A = \\frac{B_0}{\\sqrt{\\mu_0\\rho}}'
  },
  {
    id: 'q-ast-plasma-3',
    topicId: 'ast-plasma',
    pillarId: 'astrophysics',
    level: 4,
    type: 'modeling',
    stem: '电离气体被称为“等离子体”而非普通弱电离气体，核心判据之一是集体屏蔽效应：放入等离子体中的检验电荷 $q$ 的库仑电势会在特征尺度——德拜长度 $\\lambda_D = \\sqrt{\\frac{\\varepsilon_0 k_B T_e}{n_e e^2}}$ 之外被周围反向电荷云指数屏蔽为汤川势 $\\varphi(r) \\propto \\frac{1}{r}e^{-r/\\lambda_D}$。等离子体满足准电中性与集体行为的两个基本条件是？',
    options: [
      '系统尺度 $L \\ll \\lambda_D$ 且德拜球内粒子数 $N_D \\ll 1$',
      '德拜长度 $\\lambda_D$ 必须等于原子玻尔半径',
      '系统温度必须低于室温 $300\\,\\text{K}$',
      '系统宏观尺度 $L \\gg \\lambda_D$（宏观准中性）且德拜球内粒子数 $N_D = \\frac{4}{3}\\pi n_e \\lambda_D^3 \\gg 1$（集体长程作用压倒近距二体碰撞）'
    ],
    answer: 3,
    hint: '屏蔽云要有足够多的粒子参与才能平滑屏蔽，且容器要比屏蔽厚度大得多，体系才表现出整体准中性。',
    explanation: '当 $L \\gg \\lambda_D$ 时，宏观尺度上局域电荷分离被屏蔽，整体保持准中性；当德拜球内粒子数 $N_D \\gg 1$ 时，统计屏蔽图像有效，集体电磁场相互作用主导动力学（弱耦合等离子体条件）。',
    formulaLatex: '\\lambda_D = \\sqrt{\\frac{\\varepsilon_0 k_B T_e}{n_e e^2}}, \\quad L \\gg \\lambda_D, \\; N_D = \\frac{4}{3}\\pi n_e \\lambda_D^3 \\gg 1'
  },
  {
    id: 'q-ast-plasma-4',
    topicId: 'ast-plasma',
    pillarId: 'astrophysics',
    level: 4,
    type: 'pitfall',
    stem: '在磁约束聚变装置或地球范艾伦辐射带（磁镜结构）中，带电粒子在非均匀强磁场中做螺旋回旋运动时，其磁矩 $\\mu = \\frac{m v_\\perp^2}{2B}$ 是一个绝热不变量。当粒子沿磁力线飞向磁场逐渐增强的“磁镜喉部”时，为什么会被反射回来？',
    options: [
      '因为磁场对运动电荷做负功，使粒子的总动能迅速耗尽',
      '洛伦兹力永不做功故总动能 $E = \\frac{1}{2}m(v_\\parallel^2 + v_\\perp^2)$ 守恒；由于磁矩 $\\mu = \\frac{m v_\\perp^2}{2B}$ 近似守恒，$B$ 增大迫使横向动能 $\\frac{1}{2}m v_\\perp^2 = \\mu B$ 增大，从而不断挤压纵向动能 $\\frac{1}{2}m v_\\parallel^2 = E - \\mu B$ 直至 $v_\\parallel = 0$ 后被磁镜力 $F_\\parallel = -\\mu\\nabla_\\parallel B$ 弹回',
      '因为强磁场直接改变了粒子的电荷正负号',
      '无论粒子初始俯仰角多小，任何粒子都会被磁镜 $100\\%$ 反射而永不逃逸'
    ],
    answer: 1,
    hint: '记住磁场洛伦兹力 $\\mathbf{F} = q\\mathbf{v}\\times\\mathbf{B}$ 永远垂直于速度，绝不做功！能量只是在 $v_\\parallel$ 与 $v_\\perp$ 之间转换。',
    explanation: '静态磁场绝不做功，总动能守恒。粒子向强场区运动时，$\\mu = m v_\\perp^2/(2B)$ 守恒使 $v_\\perp^2$ 随 $B$ 线性增大，纵向速度 $v_\\parallel$ 减为零并反向。注意存在“损失锥”（$\\sin^2\\alpha_0 < B_{\\min}/B_{\\max}$），俯仰角过小的粒子仍会逃逸磁镜（地球极光正是损失锥内粒子沉降撞击高层大气所致）。',
    formulaLatex: '\\mu = \\frac{m v_\\perp^2}{2B} \\approx \\text{const}, \\quad F_\\parallel = -\\mu\\frac{\\partial B}{\\partial s}'
  },

  // ==================== 33. mec-rigid (mechanics, level 2) ====================
  {
    id: 'q-mec-rigid-1',
    topicId: 'mec-rigid',
    pillarId: 'mechanics',
    level: 2,
    type: 'intuition',
    stem: '在空间站失重环境中，宇航员将一把三个主转动惯量互不相等（$I_1 < I_2 < I_3$）的 T 形蝶形螺母分别绕三条惯量主轴旋转抛出，发现绕其中某条轴旋转时会周期性突然发生 $180^\\circ$ 翻滚（贾尼别科夫效应）。发生失稳翻转的是绕哪条主轴的转动？',
    options: [
      '绕最小主转动惯量轴（$I_1$）的转动',
      '绕中间主转动惯量轴（$I_2$）的转动',
      '绕最大主转动惯量轴（$I_3$）的转动',
      '三条惯量主轴在无外力矩下均绝对不稳定'
    ],
    answer: 1,
    hint: '回想网球拍定理，考察角动量球面与动能椭球面交线在三主轴交点处的几何曲率。',
    explanation: '由无力矩刚体欧拉方程线性化可知，绕最小主轴 $I_1$ 和最大主轴 $I_3$ 转动时小扰动表现为闭合椭圆振荡（稳定），而绕中间主轴 $I_2$ 转动对应波洛霍德曲线的双曲鞍点，微小扰动指数放大并沿分界线周期性 $180^\\circ$ 翻转。',
    formulaLatex: '\\delta\\ddot{\\omega}_1 = +\\frac{(I_2 - I_1)(I_3 - I_2)}{I_1 I_3}\\omega_0^2\\,\\delta\\omega_1 \\quad (I_1 < I_2 < I_3)'
  },
  {
    id: 'q-mec-rigid-2',
    topicId: 'mec-rigid',
    pillarId: 'mechanics',
    level: 2,
    type: 'derivation',
    stem: '一质量为 $M$、对称轴转动惯量为 $I_3$ 的高速自旋陀螺，质心距支点距离为 $l$，以极大角速度 $\\omega_s$ 绕对称轴自旋（$I_3\\omega_s \\gg$ 进动角动量）。在均匀重力场 $g$ 作用下，其稳态规则进动角速度 $\\Omega_p$ 为？',
    options: [
      '$\\Omega_p = \\frac{M g l}{I_3 \\omega_s}$',
      '$\\Omega_p = \\frac{I_3 \\omega_s}{M g l}$',
      '$\\Omega_p = \\sqrt{\\frac{M g l}{I_3}}$',
      '$\\Omega_p = \\frac{M g l \\sin\\theta}{I_3 \\omega_s}$'
    ],
    answer: 0,
    hint: '由 $\\vec{\\tau} = \\vec{\\Omega}_p \\times \\vec{L}$，注意重力矩大小 $\\tau = Mgl\\sin\\theta$ 与 $\\Omega_p L\\sin\\theta$ 中的 $\\sin\\theta$ 恰好消去！',
    explanation: '重力矩大小 $\\tau = Mgl\\sin\\theta$，高速自旋角动量 $L \\approx I_3\\omega_s$ 与竖直轴夹角为 $\\theta$。由 $\\tau = \\Omega_p L\\sin\\theta$，消去 $\\sin\\theta$ 得 $\\Omega_p = \\frac{Mgl}{I_3\\omega_s}$：自旋越快，陀螺进动反而越缓慢平稳，且与倾角 $\\theta$ 无关。',
    formulaLatex: '\\tau = Mgl\\sin\\theta = \\Omega_p (I_3\\omega_s)\\sin\\theta \\implies \\Omega_p = \\frac{Mgl}{I_3\\omega_s}'
  },
  {
    id: 'q-mec-rigid-3',
    topicId: 'mec-rigid',
    pillarId: 'mechanics',
    level: 2,
    type: 'modeling',
    stem: '一根细长圆柱形航天器（$I_1 < I_2 = I_3$，绕细长对称轴惯量最小）在太空中无外力矩自由自旋，但内部存在柔性天线阻尼，会极其缓慢地将转动动能 $T = \\frac{L^2}{2I_{\\text{eff}}}$ 耗散为热能（总角动量 $L$ 严格守恒）。经过漫长时间后，航天器最终会演化为哪种稳定转动姿态？',
    options: [
      '始终保持绕最小惯量轴（细长轴 $I_1$）高速自旋不变',
      '完全停止转动，角动量全部转化为热能',
      '翻转并稳定在绕最大惯量轴（横向翻滚轴 $I_3$）转动的状态，以使给定角动量 $L$ 下的转动动能 $L^2/(2I)$ 降至极小',
      '永远在三条主轴之间无规则混沌跳变'
    ],
    answer: 2,
    hint: '孤立航天器角动量 $L$ 绝对守恒，而内耗散持续降低动能 $T = L^2/(2I_{\\text{eff}})$，想让 $T$ 最小必须让 $I_{\\text{eff}}$ 怎么变？',
    explanation: '因无外力矩，总角动量 $L$ 严格守恒；内部柔性耗散只能单调降低转动动能 $T$。由于 $T = \\frac{1}{2}\\sum L_k^2/I_k \\ge L^2/(2I_{\\max})$，能量最低态对应绕最大转动惯量轴 $I_3$ 的扁平端对端翻滚（1958 年美国首颗卫星“探索者一号”正是因此失稳）。',
    formulaLatex: 'T = \\frac{L_1^2}{2I_1} + \\frac{L_2^2}{2I_2} + \\frac{L_3^2}{2I_3} \\ge \\frac{L^2}{2I_{\\max}}'
  },
  {
    id: 'q-mec-rigid-4',
    topicId: 'mec-rigid',
    pillarId: 'mechanics',
    level: 2,
    type: 'pitfall',
    stem: '关于刚体定点转动中的角速度矢量 $\\vec{\\omega}$ 与角动量矢量 $\\vec{L}$，下列哪项辨析是严格正确的？',
    options: [
      '只要刚体绕固定轴匀速旋转，其角动量 $\\vec{L}$ 就一定始终平行于角速度 $\\vec{\\omega}$',
      '刚体的转动动能必然满足 $T = \\frac{1}{2}L\\omega$',
      '角动量与角速度通过惯量张量相联系 $\\vec{L} = \\mathbf{I}\\vec{\\omega}$，一般并不共线；仅当 $\\vec{\\omega}$ 恰好沿刚体的某条惯量主轴方向时，$\\vec{L}$ 才严格平行于 $\\vec{\\omega}$',
      '只有球形刚体才存在三条互相垂直的惯量主轴'
    ],
    answer: 2,
    hint: '当不对称转子绕非主轴定轴旋转时，轴承为何会承受剧烈的周期性动反力？',
    explanation: '任何形状刚体的惯量张量 $\\mathbf{I}$ 都是实对称矩阵，故必然存在三条正交主轴。但若转轴偏离主轴，非对角惯量积非零，导致 $\\vec{L} = \\mathbf{I}\\vec{\\omega}$ 偏离转轴并随刚体一起旋转，需要轴承提供持续动平衡力矩 $\\vec{\\tau} = \\vec{\\omega}\\times\\vec{L}$。',
    formulaLatex: '\\vec{L} = \\mathbf{I}\\vec{\\omega}, \\qquad \\vec{L} \\parallel \\vec{\\omega} \\iff \\mathbf{I}\\vec{\\omega} = \\lambda\\vec{\\omega}'
  },

  // ==================== 34. em-laser (electromagnetism, level 3) ====================
  {
    id: 'q-em-laser-1',
    topicId: 'em-laser',
    pillarId: 'electromagnetism',
    level: 3,
    type: 'intuition',
    stem: '为什么处于热力学平衡态的普通发光介质（如炽热灯丝或普通钠灯）永远无法对入射光实现净受激放大（即无法产生激光）？',
    options: [
      '因为热平衡下爱因斯坦受激辐射系数 $B_{21}$ 恒等于零',
      '因为热平衡玻尔兹曼分布恒满足低能级布居大于高能级（$N_1/g_1 > N_2/g_2$），受激吸收速率永远压过受激辐射速率，唯有借外部泵浦实现“粒子数反转”才能获得净光增益',
      '因为热平衡介质中光子不服从玻色统计',
      '因为普通介质无法放入两面反射镜之间'
    ],
    answer: 1,
    hint: '比较高能级与低能级粒子数之比 $N_2/N_1 = (g_2/g_1)e^{-h\\nu/(k_BT)}$ 与 1 的大小关系。',
    explanation: '光强沿介质传播的净增益系数正比于 $(N_2/g_2 - N_1/g_1)$。在任何正温度热平衡态下，$N_2/g_2 = (N_1/g_1)e^{-h\\nu/(k_BT)} < N_1/g_1$，介质表现为净吸收；必须通过光泵浦、电注入等非平衡手段制造粒子数反转（$N_2/g_2 > N_1/g_1$）才能实现光放大。',
    formulaLatex: '\\gamma(\\nu) \\propto \\left(\\frac{N_2}{g_2} - \\frac{N_1}{g_1}\\right) B_{21} > 0 \\iff \\frac{N_2}{g_2} > \\frac{N_1}{g_1}'
  },
  {
    id: 'q-em-laser-2',
    topicId: 'em-laser',
    pillarId: 'electromagnetism',
    level: 3,
    type: 'derivation',
    stem: '一法布里-珀罗激光谐振腔由两面反射率分别为 $R_1, R_2$ 的端镜构成，腔内充满长度为 $L$、内部吸收散射损耗系数为 $\\alpha_i$ 的增益介质。由光波在腔内往返一周光强净放大不小于 $1$ 的自激条件，可得激射阈值增益系数 $g_{\\text{th}}$ 为？',
    options: [
      '$g_{\\text{th}} = \\alpha_i + \\frac{1}{L}\\ln(R_1 R_2)$',
      '$g_{\\text{th}} = \\alpha_i - \\frac{1}{2L}\\ln(R_1 R_2)$（即 $\\alpha_i + \\frac{1}{2L}\\ln\\frac{1}{R_1 R_2}$）',
      '$g_{\\text{th}} = \\alpha_i + \\frac{R_1 R_2}{2L}$',
      '$g_{\\text{th}} = \\frac{1}{2L}(1 - R_1 R_2)$'
    ],
    answer: 1,
    hint: '写下光强往返走过 $2L$ 距离并经两次镜面反射后的增益方程 $R_1 R_2 e^{2(g_{\\text{th}} - \\alpha_i)L} = 1$ 并取自然对数。',
    explanation: '光波往返一周路程为 $2L$，净放大倍数为 $R_1 R_2 \\exp[2(g - \\alpha_i)L]$。令阈值条件等于 $1$，两边取对数得 $2(g_{\\text{th}} - \\alpha_i)L = \\ln\\left(\\frac{1}{R_1 R_2}\\right)$，即 $g_{\\text{th}} = \\alpha_i + \\frac{1}{2L}\\ln\\frac{1}{R_1 R_2}$。',
    formulaLatex: 'R_1 R_2 e^{2(g_{\\text{th}} - \\alpha_i)L} = 1 \\implies g_{\\text{th}} = \\alpha_i + \\frac{1}{2L}\\ln\\!\\left(\\frac{1}{R_1 R_2}\\right)'
  },
  {
    id: 'q-em-laser-3',
    topicId: 'em-laser',
    pillarId: 'electromagnetism',
    level: 3,
    type: 'modeling',
    stem: '一台氦氖（He-Ne）气体激光器的光学谐振腔长度为 $L = 30\\,\\text{cm}$（折射率 $n \\approx 1$），其多普勒展宽增益线宽约为 $\\Delta\\nu_D = 1.5\\,\\text{GHz}$。该激光腔相邻纵模的频率间隔 $\\Delta\\nu_{\\text{FSR}} = c/(2nL)$ 是多少，大约有几个纵模能落在增益线宽内起振？',
    options: [
      '$\\Delta\\nu_{\\text{FSR}} = 500\\,\\text{MHz}$，约 $3$ 个纵模',
      '$\\Delta\\nu_{\\text{FSR}} = 1.0\\,\\text{GHz}$，约 $1$ 个纵模',
      '$\\Delta\\nu_{\\text{FSR}} = 50\\,\\text{MHz}$，约 $30$ 个纵模',
      '$\\Delta\\nu_{\\text{FSR}} = 150\\,\\text{MHz}$，约 $10$ 个纵模'
    ],
    answer: 0,
    hint: '将 $c = 3\\times 10^8\\,\\text{m/s}$ 与 $L = 0.3\\,\\text{m}$ 代入 $c/(2L)$ 计算纵模间距。',
    explanation: '纵模自由光谱范围为 $\\Delta\\nu_{\\text{FSR}} = \\frac{3\\times 10^8\\,\\text{m/s}}{2\\times 0.3\\,\\text{m}} = 5\\times 10^8\\,\\text{Hz} = 500\\,\\text{MHz}$。增益线宽 $1.5\\,\\text{GHz}$ 除以 $500\\,\\text{MHz}$ 恰好为 $3$，故腔内同时支持约 $3$ 个纵模振荡。',
    formulaLatex: '\\Delta\\nu_{\\text{FSR}} = \\frac{c}{2nL} = 500\\,\\text{MHz}, \\quad N_{\\text{modes}} \\approx \\frac{\\Delta\\nu_D}{\\Delta\\nu_{\\text{FSR}}} = 3'
  },
  {
    id: 'q-em-laser-4',
    topicId: 'em-laser',
    pillarId: 'electromagnetism',
    level: 3,
    type: 'pitfall',
    stem: '关于“二能级原子系统能否靠连续光泵浦实现稳态激光输出”以及“自发辐射与受激辐射的频率比例”，下列判断哪项准确无误？',
    options: [
      '只要把连续泵浦激光功率开到足够大，纯二能级系统就能轻松实现 $90\\%$ 以上的稳态粒子数反转',
      '纯二能级系统靠连续光泵浦最多只能把上下能级打平（$N_2 \\to N_1$，即光学漂白饱和），无法在稳态下实现粒子数反转，故实际连续激光器至少需要三能级或四能级结构；且由 $A_{21}/B_{21} \\propto \\nu^3$ 可知高频 X 射线激光阈值泵浦功率远高于红外激光',
      '在任何频率下自发辐射系数 $A_{21}$ 与受激辐射系数 $B_{21}$ 的比值都与频率无关',
      '在谐振腔内放入布儒斯特角斜片是为了把所有偏振光全部反射出腔外'
    ],
    answer: 1,
    hint: '检查纯二能级系统中当 $N_2 = N_1$ 时，泵浦光的受激吸收速率与泵浦光自身触发的受激辐射速率是否完全相等！',
    explanation: '在纯二能级系统中，泵浦光在激发 $1\\to 2$ 的同时也以同等截面 $B_{21}=B_{12}$ 诱导 $2\\to 1$ 受激跃迁，故强光极限只能使 $N_2 \\to N_1$ 而无法反转。实际激光器须引入快速无辐射弛豫的第三/第四能级形成瓶颈；同时 $A_{21}/B_{21} = 8\\pi h\\nu^3/c^3$ 随频率立方飙升，使短波激光实现极其困难。',
    formulaLatex: '\\frac{A_{21}}{B_{21}} = \\frac{8\\pi h \\nu^3}{c^3} \\propto \\nu^3'
  },

  // ==================== 35. thm-qstat (thermodynamics, level 3) ====================
  {
    id: 'q-thm-qstat-1',
    topicId: 'thm-qstat',
    pillarId: 'thermodynamics',
    level: 3,
    type: 'intuition',
    stem: '理想三维玻色气体降温低于临界温度 $T_c$ 时发生玻色-爱因斯坦凝聚（BEC），大量粒子宏观占据 $\\vec{k}=0$ 单一量子基态。驱动这一相变的根本物理机制是？',
    options: [
      '玻色原子之间强烈的范德瓦尔斯吸引力把它们拉成固体晶格',
      '纯量子统计效应：即便粒子间完全无相互作用，当温度低至热德布罗意波长 $\\lambda_{\\text{dB}}$ 超过平均粒子间距（$n\\lambda_{\\text{dB}}^3 \\ge 2.612$）时，激发态可容纳的总粒子数封顶，多余玻色子被迫宏观涌入零动量基态',
      '原子核自旋在低温下发生铁磁相变导致动量消失',
      '热力学第三定律要求所有原子在任意有限温度下速度必须为零'
    ],
    answer: 1,
    hint: '注意“理想玻色气体”中粒子间相互作用势为零，相变完全源自全同玻色子的对称波函数统计！',
    explanation: 'BEC 是罕见的无需粒子间相互作用即可发生的纯量子统计相变。在三维空间中激发态容纳上限为 $N_{\\text{ex}}^{\\max} = V\\zeta(3/2)/\\lambda_{\\text{dB}}^3 \\propto T^{3/2}$，当 $T < T_c$ 时 $N_{\\text{ex}}^{\\max} < N$，剩余粒子 $N_0 = N[1-(T/T_c)^{3/2}]$ 必然宏观凝聚至基态。',
    formulaLatex: '\\frac{N_0}{N} = 1 - \\left(\\frac{T}{T_c}\\right)^{3/2}, \\quad n\\lambda_{\\text{dB}}^3 = \\zeta(3/2) \\approx 2.612'
  },
  {
    id: 'q-thm-qstat-2',
    topicId: 'thm-qstat',
    pillarId: 'thermodynamics',
    level: 3,
    type: 'derivation',
    stem: '绝对零度（$T=0$）下的三维非相对论自由费米气体（自旋 $1/2$，简并度 $g_s=2$），数密度为 $n = N/V$。所有电子填满动量空间半径为 $k_F$ 的费米球，其费米能 $E_F$ 与数密度 $n$ 满足何种标度关系？',
    options: [
      '$E_F \\propto n^{1/3}$',
      '$E_F \\propto n^{1/2}$',
      '$E_F \\propto n^{2/3}$（精确为 $\\frac{\\hbar^2}{2m}(3\\pi^2 n)^{2/3}$）',
      '$E_F \\propto n$'
    ],
    answer: 2,
    hint: '利用 $k$ 空间体积 $\\frac{4}{3}\\pi k_F^3$ 除以单态体积 $\\frac{(2\\pi)^3}{V}$ 再乘以自旋简并度 $2$ 等于 $N$，先求出 $k_F \\propto n^{1/3}$。',
    explanation: '由 $N = 2 \\cdot \\frac{V}{(2\\pi)^3} \\cdot \\frac{4}{3}\\pi k_F^3 = \\frac{V k_F^3}{3\\pi^2}$，解得费米波矢 $k_F = (3\\pi^2 n)^{1/3}$。代入非相对论动能 $E_F = \\frac{\\hbar^2 k_F^2}{2m}$，立得 $E_F = \\frac{\\hbar^2}{2m}(3\\pi^2 n)^{2/3} \\propto n^{2/3}$，零温简并压 $P_F = \\frac{2}{5}nE_F \\propto n^{5/3}$。',
    formulaLatex: 'k_F = (3\\pi^2 n)^{1/3} \\implies E_F = \\frac{\\hbar^2}{2m}(3\\pi^2 n)^{2/3}'
  },
  {
    id: 'q-thm-qstat-3',
    topicId: 'thm-qstat',
    pillarId: 'thermodynamics',
    level: 3,
    type: 'modeling',
    stem: '若将一理想黑体空腔的热力学温度 $T$ 升高为原来的 $2$ 倍，根据普朗克辐射律推演出的维恩位移律与斯特藩-玻尔兹曼定律，其辐射峰值波长 $\\lambda_{\\max}$ 与单位面积总辐射功率 $j^*$ 将分别如何变化？',
    options: [
      '$\\lambda_{\\max}$ 缩短为原来的 $1/2$，总辐射功率 $j^*$ 暴增为原来的 $16$ 倍',
      '$\\lambda_{\\max}$ 伸长为原来的 $2$ 倍，总辐射功率 $j^*$ 增大为原来的 $4$ 倍',
      '$\\lambda_{\\max}$ 缩短为原来的 $1/2$，总辐射功率 $j^*$ 增大为原来的 $8$ 倍',
      '$\\lambda_{\\max}$ 保持不变，总辐射功率 $j^*$ 增大为原来的 $2$ 倍'
    ],
    answer: 0,
    hint: '维恩位移律 $\\lambda_{\\max} T = b$，斯特藩-玻尔兹曼律 $j^* = \\sigma T^4$。',
    explanation: '温度翻倍时，由维恩位移律 $\\lambda_{\\max} = b/T$ 知辐射峰向短波蓝移至原来的一半；由斯特藩-玻尔兹曼律 $j^* = \\sigma T^4$ 知总辐射能流增长为 $2^4 = 16$ 倍（这正是高温恒星既更偏蓝白又极其耀眼的根源）。',
    formulaLatex: '\\lambda_{\\max} T = 2.898\\times 10^{-3}\\,\\text{m}\\cdot\\text{K}, \\qquad j^* = \\sigma T^4'
  },
  {
    id: 'q-thm-qstat-4',
    topicId: 'thm-qstat',
    pillarId: 'thermodynamics',
    level: 3,
    type: 'pitfall',
    stem: '经典金属自由电子气模型按能均分定理预言每个自由电子应贡献 $\\frac{3}{2}k_B$ 的摩尔比热，然而室温实验测得金属电子对比热的贡献却比经典预言小约两个数量级。其真正物理原因是？',
    options: [
      '金属中自由电子的实际数量只有原子总数的 $1\\%$',
      '电子质量太小导致室温下动能可以忽略不计',
      '由于金属费米温度 $T_F = E_F/k_B \\sim 5\\times 10^4\\,\\text{K} \\gg 300\\,\\text{K}$，绝大多数深处于费米海内部的电子受泡利不相容原理锁死（周围高一档能级已被占满）无法吸收热能 $k_BT$，仅有费米面附近占比约 $T/T_F \\sim 1\\%$ 的电子可参与热激发',
      '金属中的电子服从玻色-爱因斯坦统计并已在室温发生凝聚'
    ],
    answer: 2,
    hint: '比较室温热能 $k_B T \\approx 0.025\\,\\text{eV}$ 与典型金属铜的费米能 $E_F \\approx 7\\,\\text{eV}$ 的巨大悬殊！',
    explanation: '铜等金属在室温下仍是高度简并的量子费米液体（$T/T_F \\sim 0.004$）。深埋在 $E_F$ 之下的电子找不到空态跃迁，只有距费米面 $\\sim k_B T$ 薄层内的电子能被热激发，故低温电子比热呈线性律 $C_{V,e} = \\frac{\\pi^2}{2}N k_B (T/T_F)$。',
    formulaLatex: 'C_{V,e} = \\frac{\\pi^2}{2} N k_B \\frac{T}{T_F} \\ll \\frac{3}{2} N k_B \\quad (T \\ll T_F)'
  },

  // ==================== 36. rel-bh-thermo (relativity, level 4) ====================
  {
    id: 'q-rel-bh-thermo-1',
    topicId: 'rel-bh-thermo',
    pillarId: 'relativity',
    level: 4,
    type: 'intuition',
    stem: '在克尔（Kerr）旋转黑洞外视界 $r_+$ 与静界 $r_{\\text{ergo}}$ 之间的「能层（Ergosphere）」区域内，以下哪项物理现象是真实发生的？',
    options: [
      '一旦进入能层，任何物体与光线都绝对无法再逃回无穷远',
      '能层位于事件视界之外，物体仍可逃逸；但由于极强的参考系拖拽效应，任何物理观测者都无法相对远方星空保持静止，必须顺着黑洞自转方向旋转，且可借彭罗斯过程从黑洞自转中提取能量',
      '能层内部时空完全平直，不受黑洞引力影响',
      '只有不旋转的史瓦西黑洞才具有厚厚的能层'
    ],
    answer: 1,
    hint: '区分“静界（无法保持静止的边界，$g_{tt}=0$）”与“事件视界（无法逃逸的边界，$r=r_+$）”。',
    explanation: '旋转黑洞的参考系拖拽在静界内强到连逆向发射的光子都会被拖着顺转（$g_{tt}>0$）。然而静界位于外视界之外，物质仍可飞离；正是利用能层中允许负无穷远能量轨道的特性，彭罗斯过程与布兰福德-日纳杰克电磁机制可抽取高达 $29.3\\%$ 的黑洞质能。',
    formulaLatex: 'r_+ = M_g + \\sqrt{M_g^2 - a^2} < r_{\\text{ergo}}(\\theta) = M_g + \\sqrt{M_g^2 - a^2\\cos^2\\theta}'
  },
  {
    id: 'q-rel-bh-thermo-2',
    topicId: 'rel-bh-thermo',
    pillarId: 'relativity',
    level: 4,
    type: 'derivation',
    stem: '史瓦西黑洞的霍金温度为 $T_H = \\frac{\\hbar c^3}{8\\pi G M k_B}$，事件视界面积为 $A = 4\\pi r_s^2 = \\frac{16\\pi G^2 M^2}{c^4}$。利用热力学第一定律 $dE = c^2 dM = T_H dS_{\\text{BH}}$ 积分，可得贝肯斯坦-霍金黑洞熵 $S_{\\text{BH}}$ 为？',
    options: [
      '$S_{\\text{BH}} = \\frac{k_B c^3 A}{4 G \\hbar}$（即每 $4$ 个普朗克面积承载 $1$ 单位无量纲熵）',
      '$S_{\\text{BH}} = \\frac{k_B c^3 A}{G \\hbar}$',
      '$S_{\\text{BH}} = \\frac{k_B c^3 V}{4 G \\hbar}$（正比于视界内三维体积 $V$）',
      '$S_{\\text{BH}} = \\frac{k_B G M}{\\hbar c}$'
    ],
    answer: 0,
    hint: '把 $dS = c^2 dM / T_H = \\frac{8\\pi G k_B}{\\hbar c} M\\,dM$ 对 $M$ 积分得 $\\frac{4\\pi G k_B}{\\hbar c}M^2$，再换算成视界面积 $A$！',
    explanation: '积分得 $S_{\\text{BH}} = \\int_0^M \\frac{8\\pi G k_B}{\\hbar c} M\' dM\' = \\frac{4\\pi G k_B M^2}{\\hbar c}$。代入 $A = 16\\pi G^2 M^2/c^4$，恰好化为 $S_{\\text{BH}} = \\frac{k_B c^3 A}{4G\\hbar} = \\frac{k_B A}{4\\ell_P^2}$，它正比于二维面积而非体积，成为全息原理的出发点。',
    formulaLatex: 'S_{\\text{BH}} = \\frac{k_B c^3 A}{4G\\hbar} = \\frac{k_B A}{4\\ell_P^2}'
  },
  {
    id: 'q-rel-bh-thermo-3',
    topicId: 'rel-bh-thermo',
    pillarId: 'relativity',
    level: 4,
    type: 'modeling',
    stem: '结合霍金温度 $T_H \\propto M^{-1}$、视界面积 $A \\propto M^2$ 以及斯特藩-玻尔兹曼黑体辐射功率 $P_H = \\sigma A T_H^4$，推算一个孤立史瓦西黑洞的霍金蒸发功率 $P_H$ 与完全蒸发寿命 $\\tau_{\\text{evap}}$ 随初始质量 $M$ 的标度律为？',
    options: [
      '$P_H \\propto M^2$，$\\tau_{\\text{evap}} \\propto M^{-1}$',
      '$P_H \\propto M^{-1}$，$\\tau_{\\text{evap}} \\propto M^2$',
      '$P_H \\propto M^{-2}$，$\\tau_{\\text{evap}} \\propto M^3$',
      '$P_H \\propto M^{-4}$，$\\tau_{\\text{evap}} \\propto M^5$'
    ],
    answer: 2,
    hint: '先算 $P_H \\propto A T_H^4 \\propto M^2 \\cdot M^{-4}$，再由 $-c^2 dM/dt = P_H$ 分离变量积分！',
    explanation: '由 $P_H \\propto A T_H^4 \\propto M^2 \\cdot M^{-4} = M^{-2}$，故质量演化方程 $-\\frac{dM}{dt} \\propto M^{-2} \\implies M^2 dM \\propto -dt$，积分得完全蒸发寿命 $\\tau_{\\text{evap}} \\propto M^3$。太阳质量黑洞寿命长达 $10^{67}$ 年，而微型原初黑洞越蒸发越炙热，末期剧烈爆发。',
    formulaLatex: 'P_H \\propto A T_H^4 \\propto M^{-2} \\implies \\tau_{\\text{evap}} \\propto M^3'
  },
  {
    id: 'q-rel-bh-thermo-4',
    topicId: 'rel-bh-thermo',
    pillarId: 'relativity',
    level: 4,
    type: 'pitfall',
    stem: '关于黑洞热力学与“黑洞信息悖论”的常见误区，以下哪项陈述是严格准确的？',
    options: [
      '质量越大的超大质量黑洞（如 M87*），其霍金辐射温度越高、蒸发越剧烈',
      '孤立史瓦西黑洞具有负热容（$C = dE/dT_H < 0$）：质量越大温度反而越低（M87* 的 $T_H \\sim 10^{-17}\\,\\text{K}$，远低于 $2.725\\,\\text{K}$ 宇宙微波背景，目前正在净吸热成长）；而信息悖论的核心冲突在于半经典热辐射看似把初始量子纯态变成了热混合态，危及量子力学幺正性',
      '只要黑洞质量大于太阳，它就绝不会发出任何霍金辐射',
      '霍金辐射证明经典物体可以从黑洞事件视界内部以超光速逃逸出来'
    ],
    answer: 1,
    hint: '检查 $T_H \\propto 1/M$ 的反比关系，并比较天体物理黑洞的霍金温度与 $2.725\\,\\text{K}$ 的 CMB 背景温度！',
    explanation: '由 $T_H \\propto 1/M$，黑洞热容 $C = c^2 \\frac{dM}{dT_H} = -\\frac{8\\pi G k_B M^2}{\\hbar c} < 0$。天体物理黑洞因 $T_H \\ll T_{\\text{CMB}}$ 实际仍在净吸收微波背景；半经典计算给出的热谱若完全不携带坍缩物质相位信息，则彻底蒸发后违背量子幺正演化，催生了佩奇曲线与引力岛前沿突破。',
    formulaLatex: 'C_{\\text{BH}} = c^2\\frac{dM}{dT_H} = -\\frac{8\\pi G k_B M^2}{\\hbar c} < 0'
  },

  // ==================== 37. qm-hydrogen (quantum, level 3) ====================
  {
    id: 'q-qm-hydrogen-1',
    topicId: 'qm-hydrogen',
    pillarId: 'quantum',
    level: 3,
    type: 'intuition',
    stem: '在非相对论薛定谔方程求解的氢原子中，能量 $E_n = -13.6\\,\\text{eV}/n^2$ 不仅与磁量子数 $m$ 无关（球对称性导致），竟然也与轨道角动量量子数 $l$（$s, p, d, f$）完全无关！这种超越普通 $SO(3)$ 旋转对称性的“偶然简并”源自？',
    options: [
      '电子与质子质量完全相等的特殊巧合',
      '纯粹 $1/r$ 库仑势独有的隐藏 $SO(4)$ 动力学对称性（量子龙格-楞次矢量 $\\hat{\\mathbf{A}}$ 与哈密顿量对易）；一旦进入多电子原子屏蔽势，该对称性破缺，$l$ 简并立刻解除',
      '氢原子中不存在离心势垒项 $\\frac{\\hbar^2 l(l+1)}{2mr^2}$',
      '因为泡利不相容原理强制所有轨道能量相等'
    ],
    answer: 1,
    hint: '在经典开普勒问题中，是什么守恒矢量阻止了椭圆轨道进动？它在量子力学中有直接对应的算符！',
    explanation: '普通球对称势 $V(r)$ 只保证 $m$ 简并（$SO(3)$ 对称）；而精确 $1/r$ 势还额外守恒龙格-楞次矢量（决定经典椭圆轨道不进动），与角动量共同生成 $SO(4)$ 对称群，强制同一主量子数 $n$ 下所有 $l = 0,1,\\dots,n-1$ 轨道严格简并。',
    formulaLatex: 'E_n = -\\frac{13.6\\,\\text{eV}}{n^2}, \\quad g_n = \\sum_{l=0}^{n-1}(2l+1) = n^2 \\;(\\text{不含自旋})'
  },
  {
    id: 'q-qm-hydrogen-2',
    topicId: 'qm-hydrogen',
    pillarId: 'quantum',
    level: 3,
    type: 'derivation',
    stem: '氢原子基态 $1s$ 波函数为 $\\psi_{100}(r) = \\frac{1}{\\sqrt{\\pi a_0^3}}e^{-r/a_0}$（$a_0$ 为玻尔半径）。其径向概率密度为 $P_{1s}(r) = 4\\pi r^2 |\\psi_{100}(r)|^2$，则电子被探测到的“最概然半径” $r_{\\text{mp}}$（使 $P_{1s}(r)$ 取最大值处）等于？',
    options: [
      '$r_{\\text{mp}} = 0$（原子核处）',
      '$r_{\\text{mp}} = a_0 / 2$',
      '$r_{\\text{mp}} = a_0$',
      '$r_{\\text{mp}} = \\frac{3}{2}a_0$'
    ],
    answer: 2,
    hint: '对 $P_{1s}(r) \\propto r^2 e^{-2r/a_0}$ 关于 $r$ 求一阶导数并令其为零！',
    explanation: '求导 $\\frac{d}{dr}(r^2 e^{-2r/a_0}) = (2r - \\frac{2r^2}{a_0})e^{-2r/a_0} = 0$，解得非零极大值点 $r_{\\text{mp}} = a_0$！虽然体概率密度 $|\\psi|^2$ 在核处 $r=0$ 最大，但球壳体积元 $4\\pi r^2 dr$ 在 $r=0$ 为零，故最概然半径恰等于玻尔半径（注意平均半径 $\\langle r \\rangle = \\frac{3}{2}a_0$）。',
    formulaLatex: '\\frac{d}{dr}\\!\\left(r^2 e^{-2r/a_0}\\right) = 0 \\implies r_{\\text{mp}} = a_0, \\quad \\langle r \\rangle = \\frac{3}{2}a_0'
  },
  {
    id: 'q-qm-hydrogen-3',
    topicId: 'qm-hydrogen',
    pillarId: 'quantum',
    level: 3,
    type: 'modeling',
    stem: '氢原子巴尔末系最著名的红色谱线 $H_\\alpha$ 对应电子从 $n=3$ 跃迁至 $n=2$。已知氢原子基态结合能为 $13.6\\,\\text{eV}$，估算 $H_\\alpha$ 光子的能量 $\\Delta E$ 与波长 $\\lambda$（利用 $hc \\approx 1240\\,\\text{eV}\\cdot\\text{nm}$）约为？',
    options: [
      '$\\Delta E \\approx 1.89\\,\\text{eV}$，$\\lambda \\approx 656\\,\\text{nm}$（红光）',
      '$\\Delta E \\approx 10.2\\,\\text{eV}$，$\\lambda \\approx 122\\,\\text{nm}$（紫外）',
      '$\\Delta E \\approx 3.40\\,\\text{eV}$，$\\lambda \\approx 365\\,\\text{nm}$（近紫外）',
      '$\\Delta E \\approx 2.55\\,\\text{eV}$，$\\lambda \\approx 486\\,\\text{nm}$（青蓝光）'
    ],
    answer: 0,
    hint: '计算 $13.6\\times(1/2^2 - 1/3^2) = 13.6\\times 5/36$，再用 $1240/\\Delta E$ 得纳米波长！',
    explanation: '$\\Delta E = E_3 - E_2 = 13.6\\left(\\frac{1}{4} - \\frac{1}{9}\\right) = 13.6\\times\\frac{5}{36} \\approx 1.89\\,\\text{eV}$，对应波长 $\\lambda = \\frac{hc}{\\Delta E} \\approx \\frac{1240}{1.89} \\approx 656\\,\\text{nm}$，正是星云与太阳色球层耀眼的 $H_\\alpha$ 红光。',
    formulaLatex: '\\Delta E_{3\\to 2} = 13.6\\!\\left(\\frac{1}{4} - \\frac{1}{9}\\right)\\text{eV} \\approx 1.89\\,\\text{eV} \\implies \\lambda \\approx 656\\,\\text{nm}'
  },
  {
    id: 'q-qm-hydrogen-4',
    topicId: 'qm-hydrogen',
    pillarId: 'quantum',
    level: 3,
    type: 'pitfall',
    stem: '相对论狄拉克方程精确预言了氢原子精细结构仅依赖主量子数 $n$ 与总角动量 $j$，因此 $2S_{1/2}$ 与 $2P_{1/2}$ 能级应当严格简并。然而 1947 年威利斯·兰姆用微波共振实验测出 $2S_{1/2}$ 比 $2P_{1/2}$ 略高约 $1057\\,\\text{MHz}$（兰姆位移）。这一微小劈裂揭示了什么重大物理效应？',
    options: [
      '说明电子实际上并没有自旋 $1/2$',
      '说明电磁场的量子化真空涨落（QED 虚光子零点电磁场抖动）使在原子核处概率密度非零的 $2S_{1/2}$ 电子感受到略微涂抹减弱的核库仑势，从而略微抬高其能级',
      '仅仅是地球地磁场引起的普通塞曼劈裂',
      '说明狄拉克方程违反了能量守恒定律'
    ],
    answer: 1,
    hint: '对比 $2S$ 态（在核点 $r=0$ 处 $|\\psi(0)|^2 \\ne 0$）与 $2P$ 态（在 $r=0$ 处波函数为零）对核附近短程量子真空涨落的敏感度！',
    explanation: '狄拉克方程把电磁场当作经典静电场处理。在量子电动力学（QED）中，真空电磁零点涨落使电子位置发生微弱抖动；$2S_{1/2}$ 电子有概率深入核奇点 $r\\to 0$，抖动使其有效平均库仑吸引减弱，能级抬升约 $1057\\,\\text{MHz}$。这一发现直接催生了重整化 QED。',
    formulaLatex: '\\Delta\\nu_{\\text{Lamb}}(2S_{1/2} - 2P_{1/2}) \\approx 1057\\,\\text{MHz} \\propto \\alpha^5 m_e c^2 / h'
  },

  // ==================== 38. cnd-mott-spin (condensed, level 4) ====================
  {
    id: 'q-cnd-mott-spin-1',
    topicId: 'cnd-mott-spin',
    pillarId: 'condensed',
    level: 4,
    type: 'intuition',
    stem: '根据单电子布洛赫能带理论，每个原胞含奇数个价电子（如半满能带）的晶体必定是金属。然而许多过渡金属氧化物（如 NiO 及未掺杂铜氧化物母体）明明处于半满填充，实测却是带隙数电子伏特的良好绝缘体（莫特绝缘体）。其核心成因是？',
    options: [
      '晶体内部存在极高密度的晶界杂质把电子全部阻挡',
      '强电子-电子在位库仑排斥 $U \\gg t$：当每个格点已占据一个电子时，任何电子跃迁到邻位形成双占据都需付出巨大库仑排斥代价 $U$，导致电子在格点上集体局域“交通堵塞”，单带劈裂为上下哈伯德带',
      '晶格热振动在绝对零度时彻底破坏了布洛赫定理',
      '这些材料中的电子全部转化为中子而不再带电'
    ],
    answer: 1,
    hint: '在 Hubbard 模型 $H = -t\\sum c_i^\\dagger c_j + U\\sum n_{i\\uparrow}n_{i\\downarrow}$ 中，当 $U/t \\to \\infty$ 且每格点恰好 $1$ 个电子时，电子还能自由跳动吗？',
    explanation: '布洛赫能带论忽略了电子间的强关联排斥。在半满 Hubbard 模型中，一旦同位排斥能 $U$ 压倒动能带宽 $W \\sim zt$，电子为规避双占据能量罚金 $U$ 而彼此锁死在各自格点上，金属相变为莫特绝缘体（并因超交换呈现反铁磁序）。',
    formulaLatex: 'H = -t\\sum_{\\langle i,j\\rangle,\\sigma}(c_{i\\sigma}^\\dagger c_{j\\sigma}+\\text{h.c.}) + U\\sum_i n_{i\\uparrow}n_{i\\downarrow}'
  },
  {
    id: 'q-cnd-mott-spin-2',
    topicId: 'cnd-mott-spin',
    pillarId: 'condensed',
    level: 4,
    type: 'derivation',
    stem: '在巨磁阻（GMR）三层自旋阀的莫特二电流模型中，自旋向上与向下电子沿两条独立并联通道导电。设单个铁磁层对多数自旋电阻为 $r$、对少数自旋电阻为 $\\alpha r$（$\\alpha > 1$）。则两铁磁层磁化平行态电阻 $R_P$ 与反平行态电阻 $R_{AP}$ 的相对磁阻比 $\\mathrm{GMR} = (R_{AP} - R_P)/R_P$ 等于？',
    options: [
      '$\\frac{(\\alpha - 1)^2}{4\\alpha}$',
      '$\\frac{\\alpha - 1}{\\alpha + 1}$',
      '$\\frac{\\alpha + 1}{2\\alpha}$',
      '$0$'
    ],
    answer: 0,
    hint: '平行态两通道串联电阻分别为 $2r$ 与 $2\\alpha r$；反平行态两通道串联电阻均为 $(1+\\alpha)r$，分别求两通道并联总阻！',
    explanation: '平行态：$R_P = (2r)\\parallel(2\\alpha r) = \\frac{2\\alpha}{1+\\alpha}r$；反平行态：每条自旋通道都必穿过一次低阻层与一次高阻层，故 $R_{AP} = [(1+\\alpha)r]\\parallel[(1+\\alpha)r] = \\frac{1+\\alpha}{2}r$。代入比值：$\\mathrm{GMR} = \\frac{(1+\\alpha)^2/(4\\alpha) - 1}{1} = \\frac{(\\alpha-1)^2}{4\\alpha}$。',
    formulaLatex: 'R_P = \\frac{2\\alpha}{1+\\alpha}r, \\quad R_{AP} = \\frac{1+\\alpha}{2}r \\implies \\mathrm{GMR} = \\frac{(\\alpha - 1)^2}{4\\alpha}'
  },
  {
    id: 'q-cnd-mott-spin-3',
    topicId: 'cnd-mott-spin',
    pillarId: 'condensed',
    level: 4,
    type: 'modeling',
    stem: '在强关联半满 Hubbard 模型（$U \\gg t$）中，相邻格点两个电子之间通过二阶微扰“虚拟跃迁”产生有效反铁磁超交换耦合 $J_{\\text{SE}} = 4t^2/U$。若某过渡金属氧化物的跃迁积分 $t = 0.3\\,\\text{eV}$、在位库仑排斥 $U = 3.0\\,\\text{eV}$，估算其有效反铁磁交换耦合常数 $J_{\\text{SE}}$ 为？',
    options: [
      '$0.03\\,\\text{eV}$',
      '$0.30\\,\\text{eV}$',
      '$0.12\\,\\text{eV}$',
      '$1.20\\,\\text{eV}$'
    ],
    answer: 2,
    hint: '直接将 $t = 0.3\\,\\text{eV}$ 与 $U = 3.0\\,\\text{eV}$ 代入超交换公式 $J_{\\text{SE}} = 4t^2/U$。',
    explanation: '$J_{\\text{SE}} = \\frac{4 \\times (0.3\\,\\text{eV})^2}{3.0\\,\\text{eV}} = \\frac{0.36}{3.0}\\,\\text{eV} = 0.12\\,\\text{eV}$（约 $1400\\,\\text{K}$ 能量标度，与铜氧化物超导母体 $\\text{La}_2\\text{CuO}_4$ 实测反铁磁交换常数高度吻合！）。',
    formulaLatex: 'J_{\\text{SE}} = \\frac{4t^2}{U} = \\frac{4\\times 0.09}{3.0}\\,\\text{eV} = 0.12\\,\\text{eV}'
  },
  {
    id: 'q-cnd-mott-spin-4',
    topicId: 'cnd-mott-spin',
    pillarId: 'condensed',
    level: 4,
    type: 'pitfall',
    stem: '许多初学者直觉以为铁磁体（如铁、钴、镍）中相邻原子磁矩强力对齐靠的是两个微小磁铁之间的经典磁偶极-磁偶极相互作用。这一直觉为何差了整整三个数量级？',
    options: [
      '因为电子并不携带磁偶极矩',
      '因为经典磁偶极作用能仅约 $\\frac{\\mu_0\\mu_B^2}{4\\pi r^3} \\sim 10^{-4}\\,\\text{eV}$（对应居里温度不足 $1\\,\\text{K}$）；真正支撑室温铁磁性（如铁的 $T_C = 1043\\,\\text{K}$）的是纯量子力学的「海森堡静电交换作用」——泡利不相容原理使不同自旋对称性对应不同的电子云空间分布，从而产生高达 $0.1\\,\\text{eV}$ 级的库仑静电能量差',
      '因为原子核之间的万有引力主导了铁磁对齐',
      '因为海森堡交换作用是一种超越电磁力的新型第五基本力'
    ],
    answer: 1,
    hint: '估算两颗相距 $r \\approx 0.25\\,\\text{nm}$ 的玻尔磁子间磁偶极相互作用能与室温 $k_BT \\approx 0.025\\,\\text{eV}$ 的悬殊差距！',
    explanation: '经典磁偶极能标度仅 $\\sim 1\\,\\text{K}$，根本无法抵抗室温热骚动。铁磁与反铁磁的根源是静电库仑力与量子全同费米子反对称性的联手（海森堡交换耦合 $J$），它不涉及任何新基本力，却把静电斥力差异转化成了强大的等效自旋耦合。',
    formulaLatex: 'H_{\\text{Heis}} = -\\sum_{\\langle i,j\\rangle} J_{ij}\\,\\vec{S}_i\\cdot\\vec{S}_j, \\quad E_{\\text{ex}} \\sim 0.1\\,\\text{eV} \\gg E_{\\text{dip}} \\sim 10^{-4}\\,\\text{eV}'
  },

  // ==================== 39. prt-qcd-rg (particle, level 4) ====================
  {
    id: 'q-prt-qcd-rg-1',
    topicId: 'prt-qcd-rg',
    pillarId: 'particle',
    level: 4,
    type: 'intuition',
    stem: '在量子电动力学（QED）中，探测能量越高（距离越短）有效电磁耦合常数 $\\alpha(Q^2)$ 越大；而在量子色动力学（QCD）中恰恰相反，探测能量越高强耦合常数 $\\alpha_s(Q^2)$ 反而越小（渐近自由）。造成这一惊天反转的根本物理原因是？',
    options: [
      '夸克带分数电荷而电子带整数电荷',
      '光子本身呈电中性不会相互直接作用，虚电子对产生真空屏蔽；而 QCD 为非阿贝尔 $SU(3)_c$ 规范场，胶子自身携带色荷并发生三胶子/四胶子自耦合，导致压倒性的真空“反屏蔽”效应，使短距色力变弱、长距色力增强并禁闭夸克',
      '胶子具有比质子大得多的静止质量',
      '强相互作用不服从狭义相对论与量子力学'
    ],
    answer: 1,
    hint: '比较阿贝尔规范玻色子（不带电荷的光子）与非阿贝尔规范玻色子（携带色荷的 8 种胶子）的本质区别！',
    explanation: 'QCD 单圈贝塔函数中，夸克圈产生屏蔽（$+\\frac{2}{3}n_f$），而胶子自相互作用圈产生强反屏蔽（$-11$）。只要夸克味数 $n_f \\le 16$（自然界 $n_f=6$），$\\beta(g_s) < 0$，导出高能渐近自由与低能强耦合禁闭。',
    formulaLatex: '\\beta(g_s) = -\\frac{g_s^3}{16\\pi^2}\\left(11 - \\frac{2}{3}n_f\\right) < 0'
  },
  {
    id: 'q-prt-qcd-rg-2',
    topicId: 'prt-qcd-rg',
    pillarId: 'particle',
    level: 4,
    type: 'derivation',
    stem: '依据单圈重整化群方程 $\\mu\\frac{dg_s}{d\\mu} = -\\frac{b_0}{16\\pi^2}g_s^3$（其中 $b_0 = 11 - \\frac{2}{3}n_f > 0$，强耦合常数 $\\alpha_s = g_s^2/(4\\pi)$），积分后 $\\alpha_s(Q^2)$ 随动量转移能标 $Q$ 的渐近自由跑动公式为？',
    options: [
      '$\\alpha_s(Q^2) = \\frac{4\\pi}{b_0 \\ln(Q^2/\\Lambda_{\\text{QCD}}^2)}$',
      '$\\alpha_s(Q^2) = \\alpha_0 \\left(\\frac{Q}{\\Lambda_{\\text{QCD}}}\\right)^2$',
      '$\\alpha_s(Q^2) = \\frac{b_0}{4\\pi}\\ln\\!\\left(\\frac{Q^2}{\\Lambda_{\\text{QCD}}^2}\\right)$',
      '$\\alpha_s(Q^2) = \\alpha_0 e^{-Q/\\Lambda_{\\text{QCD}}}$'
    ],
    answer: 0,
    hint: '将方程改写为 $\\frac{d\\alpha_s}{d\\ln Q^2} = -\\frac{b_0}{4\\pi}\\alpha_s^2$，即 $\\frac{d(1/\\alpha_s)}{d\\ln Q^2} = +\\frac{b_0}{4\\pi}$，直接积分即可！',
    explanation: '因为 $1/\\alpha_s(Q^2)$ 随 $\\ln Q^2$ 线性增长：$1/\\alpha_s(Q^2) = \\frac{b_0}{4\\pi}\\ln(Q^2/\\Lambda_{\\text{QCD}}^2)$，取倒数即得 $\\alpha_s(Q^2) = \\frac{4\\pi}{b_0\\ln(Q^2/\\Lambda_{\\text{QCD}}^2)} = \\frac{12\\pi}{(33 - 2n_f)\\ln(Q^2/\\Lambda_{\\text{QCD}}^2)}$。当 $Q \\to \\infty$ 时 $\\alpha_s \\to 0$，而当 $Q \\to \\Lambda_{\\text{QCD}}$ 时微扰论失效进入禁闭区。',
    formulaLatex: '\\alpha_s(Q^2) = \\frac{4\\pi}{b_0 \\ln(Q^2/\\Lambda_{\\text{QCD}}^2)} \\xrightarrow{Q\\to\\infty} 0'
  },
  {
    id: 'q-prt-qcd-rg-3',
    topicId: 'prt-qcd-rg',
    pillarId: 'particle',
    level: 4,
    type: 'modeling',
    stem: '在强子内部，正反夸克被色通量管束缚，长程线性禁闭势为 $V(r) \\approx \\sigma r$，其中弦张力 $\\sigma \\approx 0.9\\,\\text{GeV/fm}$。若试图把一对夸克强行拉远，当通量管储能达到足以在真空中凭空产生一对轻夸克（如生成两只总质量约 $2m_\\pi \\approx 0.28\\,\\text{GeV}$ 乃至典型强子阈值 $\\sim 1.0\\,\\text{GeV}$ 的新介子）时通量管就会断裂。估算典型弦断裂距离 $r_{\\text{break}}$ 的数量级约为？',
    options: [
      '$10^{-5}\\,\\text{fm}$',
      '$10^3\\,\\text{fm}$（原子核的一百倍）',
      '$1\\,\\text{fm}$（恰与质子/强子半径同量级）',
      '$1\\,\\text{nm}$（原子尺寸）'
    ],
    answer: 2,
    hint: '令线性储能 $\\sigma r_{\\text{break}} \\sim 1\\,\\text{GeV}$，直接除以弦张力 $\\sigma \\approx 0.9\\,\\text{GeV/fm}$！',
    explanation: '$r_{\\text{break}} \\sim \\frac{1\\,\\text{GeV}}{0.9\\,\\text{GeV/fm}} \\approx 1.1\\,\\text{fm}$。这正是为什么强子尺寸锁定在 $1\\,\\text{fm}$ 左右，且高能对撞机中打出的夸克在飞行不到 $1\\,\\text{fm}$ 距离内就会不断扯断色弦、强子化形成一束锥形粒子「喷注（Jet）」。',
    formulaLatex: '\\sigma r_{\\text{break}} \\sim 1\\,\\text{GeV} \\implies r_{\\text{break}} \\approx 1.1\\,\\text{fm}'
  },
  {
    id: 'q-prt-qcd-rg-4',
    topicId: 'prt-qcd-rg',
    pillarId: 'particle',
    level: 4,
    type: 'pitfall',
    stem: '科普中常说“希格斯玻色子赋予了宇宙万物几乎全部的质量”。若以构成日常可见物质主要质量的质子（$m_p \\approx 938\\,\\text{MeV}/c^2$）为例，这一说法存在什么重大概念偏差？',
    options: [
      '毫无偏差，质子内部两个上夸克与一个下夸克的希格斯静止质量之和正好等于 $938\\,\\text{MeV}/c^2$',
      '质子内三个价夸克由希格斯机制获得的流质量之和仅约 $9\\,\\text{MeV}/c^2$（不到质子总质量的 $1\\%$）；质子超过 $98\\%$ 的质量实际上源于 QCD 禁闭场中剧烈运动的夸克动能、胶子场能与 QCD 标度反常（经 $m = E/c^2$ 体现为宏观惯性质量）',
      '质子的质量完全来自其绕原子核运动时的电子静电势能',
      '希格斯机制只赋予光子质量，不与任何夸克耦合'
    ],
    answer: 1,
    hint: '上夸克流质量仅约 $2.2\\,\\text{MeV}$，下夸克仅约 $4.7\\,\\text{MeV}$，把 $2m_u + m_d$ 加起来和 $938\\,\\text{MeV}$ 比一比！',
    explanation: '希格斯机制赋予电子、夸克和 $W/Z$ 玻色子基本静质量（这对原子稳定至关重要），但对于重子物质而言，$2m_u + m_d \\approx 9\\,\\text{MeV}$ 仅占质子质量的 $1\\%$！其余 $99\\%$ 质量来自 QCD 强相互作用禁闭的动力学能量——这就是弗兰克·维尔切克所称的「无质量生质量（Mass without Mass）」。',
    formulaLatex: 'm_p \\approx 938\\,\\text{MeV}/c^2 \\gg 2m_u + m_d \\approx 9\\,\\text{MeV}/c^2'
  },

  // ==================== 40. ast-nonlinear (astrophysics, level 3) ====================
  {
    id: 'q-ast-nonlinear-1',
    topicId: 'ast-nonlinear',
    pillarId: 'astrophysics',
    level: 3,
    type: 'intuition',
    stem: '在浅水波或非线性光纤中，KdV 方程 $\\partial_t u + 6u\\partial_x u + \\partial_x^3 u = 0$ 所支持的「孤立子（Soliton）」既不因色散而摊平，也不因非线性而倾覆破碎，且两孤立子迎头或追击碰撞后仍能毫发无损地各自穿过。维持孤立子形态不朽的核心物理平衡是？',
    options: [
      '流体粘性耗散把所有高频波纹全部吸收殆尽',
      '非线性对流项 $6u\\partial_x u$ 引起的波前陡化效应（波峰跑得快）与三阶色散项 $\\partial_x^3 u$ 引起的波包展宽效应（不同波数相速不同）在每一点达到精确动态抵消',
      '因为 KdV 方程是严格满足线性叠加原理的线性波动方程',
      '外界持续施加与波速同步的周期性机械推力'
    ],
    answer: 1,
    hint: '单独看 $\\partial_t u + 6u\\partial_x u = 0$ 会形成激波破碎，单独看 $\\partial_t u + \\partial_x^3 u = 0$ 会色散弥散，两者叠加呢？',
    explanation: '非线性陡化把能量往高波数推，而色散把高波数成分拉散开；在精确的 $\\operatorname{sech}^2$ 轮廓下两者分毫不差地互相抵消，形成稳定的局域行波包。更惊人的是 KdV 方程完全可积，拥有无穷多守恒律，使孤立子碰撞如粒子般弹性穿透且仅留相位移动。',
    formulaLatex: '\\underbrace{\\frac{\\partial u}{\\partial t}}_{\\text{演化}} + \\underbrace{6u\\frac{\\partial u}{\\partial x}}_{\\text{非线性陡化}} + \\underbrace{\\frac{\\partial^3 u}{\\partial x^3}}_{\\text{色散展宽}} = 0'
  },
  {
    id: 'q-ast-nonlinear-2',
    topicId: 'ast-nonlinear',
    pillarId: 'astrophysics',
    level: 3,
    type: 'derivation',
    stem: '对于 KdV 方程 $\\partial_t u + 6u\\partial_x u + \\partial_x^3 u = 0$ 的精确单孤立子解 $u(x,t) = A\\,\\operatorname{sech}^2[\\kappa(x - ct)]$，其振幅 $A$、特征波宽倒数 $\\kappa$ 与传播速度 $c$ 之间满足何种定量锁定关系？',
    options: [
      '波速 $c$ 为常数，与振幅 $A$ 完全无关',
      '振幅越高速度越慢：$c \\propto 1/A$',
      '振幅越高速度越快且波包越窄：$A = c/2$，$\\kappa = \\sqrt{c}/2$（即 $c = 2A$，波宽 $w \\propto A^{-1/2}$）',
      '振幅与速度成平方关系且波宽恒定不变'
    ],
    answer: 2,
    hint: '令 $\\xi = x - ct$ 代入方程并积分两次，比较 $\\operatorname{sech}^2(\\kappa\\xi)$ 各次幂系数！',
    explanation: '令 $u = f(\\xi)$，KdV 化为 $-c f\' + 6ff\' + f\'\'\' = 0$，积分得 $f\'\' = cf - 3f^2$（渐近为零）。利用 $(\\operatorname{sech}^2(\\kappa\\xi))\'\' = 4\\kappa^2\\operatorname{sech}^2 - 6\\kappa^2\\operatorname{sech}^4$，比对系数立得 $4\\kappa^2 = c$ 与 $3A = 6\\kappa^2 \\implies A = c/2$。所以高孤子必追上矮孤子！',
    formulaLatex: 'u(x,t) = \\frac{c}{2}\\,\\operatorname{sech}^2\\!\\left[\\frac{\\sqrt{c}}{2}(x - ct - x_0)\\right] \\implies c = 2A,\\; w \\propto \\frac{1}{\\sqrt{A}}'
  },
  {
    id: 'q-ast-nonlinear-3',
    topicId: 'ast-nonlinear',
    pillarId: 'astrophysics',
    level: 3,
    type: 'modeling',
    stem: '在艾伦·图灵提出的双组分「激活剂 $u$ — 抑制剂 $v$」反应扩散自组织模型中，为了从原本均匀稳定的化学/生物介质中自发涌现出周期性的条纹或斑点（图灵斑图），激活剂与抑制剂的扩散系数 $D_u, D_v$ 必须满足什么关键尺度条件？',
    options: [
      '两者扩散系数必须严格相等（$D_u = D_v$）',
      '激活剂扩散速度远快于抑制剂（$D_u \\gg D_v$）',
      '抑制剂扩散速度必须显著快于激活剂（$D_v \\gg D_u$），即“短程自激活 + 长程侧向抑制”',
      '两者扩散系数必须全部为零'
    ],
    answer: 2,
    hint: '想象一小块区域的激活剂浓度偶然升高：它同时生产抑制剂，如果抑制剂迅速向四周扩散封锁邻近区域，而激活剂留在原地放大，会发生什么？',
    explanation: '图灵扩散驱动失稳要求 $D_v f_u + D_u g_v > 2\\sqrt{D_u D_v (f_u g_v - f_v g_u)} > 0$。由于均匀稳态要求 $f_u + g_v < 0$（激活剂 $f_u>0$，抑制剂自衰减 $g_v<0$ 且 $|g_v|>f_u$），唯有当 $D_v > D_u$（常需 $D_v/D_u$ 足够大）才能使 $D_v f_u + D_u g_v > 0$，触发特定波长 $2\\pi/k_c$ 的空间周期失稳。',
    formulaLatex: 'D_v f_u + D_u g_v > 2\\sqrt{D_u D_v \\det J} > 0 \\implies D_v \\gg D_u'
  },
  {
    id: 'q-ast-nonlinear-4',
    topicId: 'ast-nonlinear',
    pillarId: 'astrophysics',
    level: 3,
    type: 'pitfall',
    stem: '关于“扩散过程只会把空间不均匀抹平至热力学死寂”以及“图灵斑图自发生成有序结构是否违背热力学第二定律”，下列辨析最准确的是？',
    options: [
      '图灵斑图局部熵降低，因此严格证伪了热力学第二定律',
      '孤立平衡态系统中扩散确实单调抹平浓度梯度；但图灵斑图诞生于持续输入自由能与反应物、排出废热的开放远离平衡系统（耗散结构），系统总熵产仍严格为正，扩散与非平衡非线性反应的耦合反而成为打破空间对称、雕刻宏观有序的创造性力量',
      '孤立封闭烧杯在达到化学平衡后依然能永久维持静止图灵条纹',
      '两个 KdV 孤立子碰撞叠加瞬间总波高一定严格等于两孤立子振幅之和 $A_1 + A_2$'
    ],
    answer: 1,
    hint: '联系普里戈金耗散结构理论：斑马胚胎发育或 BZ 化学反应器是孤立封闭系统还是开放能量流系统？',
    explanation: '图灵自组织结构是典型的非平衡耗散结构，依赖持续的化学自由能供给，宇宙总熵仍严格增加。此外（针对干扰项 D），KdV 方程是非线性的，双孤立子重合瞬间的最大波高实际上小于 $A_1 + A_2$，并非简单线性相加！',
    formulaLatex: '\\frac{dS_{\\text{tot}}}{dt} = \\frac{dS_{\\text{sys}}}{dt} + \\frac{dS_{\\text{env}}}{dt} > 0'
  }
];
