// 格物天枢 · QuantaForge — 跨学科物理学工程奇迹与科研启迪案例库
// 严格遵循 V2.0 全局字典 (4 大跨界领域 × 5 案例 = 20 案例，100% 绑定实时仿真 demoType)

export const CASE_DOMAINS = [
  {
    id: 'semiconductor-quantum',
    name: '芯片与量子计算',
    desc: '电子能带、量子隧穿、自旋电子巨磁阻、布洛赫球拉比操控与贝尔纠缠如何铸就现代千亿级芯片与量子科技'
  },
  {
    id: 'optics-em',
    name: '电磁波与精密传感',
    desc: '约瑟夫森超导干涉、激光干涉与飞秒光频梳、电磁波相控阵与四极电势陷阱如何突破人类时空感知极限'
  },
  {
    id: 'energy-thermo',
    name: '能源热统与聚变',
    desc: '卡诺循环极限、托卡马克聚变点火、伊辛相变、激光冷却 BEC 与分子动理论如何驾驭能源转化与量子物态'
  },
  {
    id: 'aero-cosmos',
    name: '航天轨道、气动与宇宙',
    desc: '三体拉格朗日流形、伯努利环量升力、EHT 克尔旋转黑洞成像与双黑洞引力波如何指引人类探索星海'
  }
];

export const CASES = [
  // ==================== 1. SEMICONDUCTOR & QUANTUM (4) ====================
  {
    id: 'case-transistor-band',
    domainId: 'semiconductor-quantum',
    title: '硅基芯片能带工程与 PN 结晶体管开关',
    subtitle: '以 ppm 级杂质调控耗尽层势垒，点亮千亿晶体管算力时代',
    impactMetric: '单颗先进制程芯片集成超 1000 亿只晶体管 · 开关速度突破吉赫兹',
    mathCore: '布洛赫能带 · 泊松耗尽层 · 肖克利指数伏安律',
    formulaLatex: 'I = I_s\\!\\left(e^{\\frac{qV}{k_B T}} - 1\\right), \\qquad V_{bi} = \\frac{k_B T}{q}\\ln\\!\\left(\\frac{N_A N_D}{n_i^2}\\right)',
    painPoint: '早期真空电子管体积庞大、灯丝能耗惊人且极易烧毁，而纯金属导电无法关断、绝缘体又彻底不通电，电子工程亟需一种无机械运动部件、可高速微缩的固态电流开关。',
    mathAbstraction: '利用硅晶体 $E_g \\approx 1.12\\,\\text{eV}$ 恰到好处的禁带，在相邻区域分别掺入受主（P 型）与施主（N 型）杂质；载流子跨越界面扩散后在交界处留下固定空间电荷区（耗尽层），一维泊松方程直接把电荷密度转化为弯曲的内建势垒 $qV_{bi}$，外加毫伏级偏压 $V$ 即可指数调制越垒扩散流。',
    variables: [
      { symbol: 'E_g', meaning: '半导体带隙宽度（eV），硅室温约 1.12 eV，决定本征激发阈值' },
      { symbol: 'N_A, N_D', meaning: '受主/施主掺杂浓度（cm⁻³），精准设定费米能级与耗尽层宽度' },
      { symbol: 'V_{bi}', meaning: 'PN 结零偏内建电势差（V），阻止平衡态多子继续净扩散' },
      { symbol: 'k_B T / q', meaning: '热电压标度（V，室温约 25.85 mV），决定二极管亚阈值开关斜率极限' }
    ],
    breakthroughLever: '热电压 $k_B T/q \\approx 26\\,\\text{mV}$ 造就了极其陡峭的指数杠杆：仅需施加 $+0.6\\,\\text{V}$ 正向偏压就能让导通电流暴增 $10^{10}$ 倍，而在反偏下势垒拉宽锁死电流；引入栅极氧化层构成 MOSFET 后更是实现了几乎零静态输入电流的场效应数字逻辑开关。',
    researchTransferKey: '在「过强导通」与「彻底锁死」之间寻找具备中等势垒（禁带）的介质，通过微弱外部控制场调制势垒高度，借助指数激活律 $e^{-\\Delta E/k_BT}$ 即可获得极高开关比。',
    transferExamples: [
      '钙钛矿与多结叠层太阳能电池：精准梯度匹配不同带隙 $E_g$ 吸收太阳全光谱，突破单结肖克利-奎伊瑟效率极限',
      '第三代宽禁带功率芯片（SiC / GaN）：将 $E_g$ 提升至 $3.2\\text{–}3.4\\,\\text{eV}$，使击穿电场暴增十倍，重塑电动汽车逆变器',
      '神经形态忆阻器与铁电晶体管（FeFET）：用极化翻转势垒调制实现存算一体低功耗 AI 硬件加速'
    ],
    topicIds: ['cnd-band', 'qm-wave', 'cnd-topo'],
    milestoneIds: ['his-transistor', 'his-schrodinger'],
    demoType: 'band_pn',
    researchPrompt: '请结合 PN 结与 MOSFET 的热离子发射亚阈值摆幅极限（室温下不低于 $60\\,\\text{mV/dec}$ 的“玻尔兹曼暴政”），分析隧穿场效应晶体管（TFET）与负电容晶体管如何试图从物理机制上打破这一功耗瓶颈。'
  },
  {
    id: 'case-tunneling-stm',
    domainId: 'semiconductor-quantum',
    title: '扫描隧道显微镜（STM）与单原子量子隧穿成像',
    subtitle: '把波函数在真空禁区里的指数衰减尾巴变成亚埃级纳米标尺',
    impactMetric: '垂直高度分辨达 0.01 nm（1/10 原子直径）· 实现单原子直视与精准搬运',
    mathCore: '定态薛定谔方程 · 势垒指数隧穿 · 局域态密度',
    formulaLatex: 'I_t(d) \\propto V\\,\\rho_s(E_F)\\,\\exp\\!\\left(-2\\kappa d\\right), \\qquad \\kappa = \\frac{\\sqrt{2m_e\\phi}}{\\hbar}',
    painPoint: '受限于光学瑞利衍射极限（$\\sim 200\\,\\text{nm}$），传统光学显微镜绝无可能看清直径仅 $0.2\\,\\text{nm}$ 的单个原子；而高能电子显微镜会轰击破坏脆弱的二维材料与表面分子结构。',
    mathAbstraction: '将原子级尖锐金属探针悬停在导电样品上方不到 $1\\,\\text{nm}$ 处，针尖与样品之间的真空间隙构成高度约等于功函数 $\\phi \\approx 4\\,\\text{eV}$ 的矩形势垒。经典电子能量远低于 $\\phi$ 无法跃过，但薛定谔方程预言电子波函数在真空内以 $e^{-\\kappa d}$ 衰减渗透，在毫伏偏压下形成皮安至纳安级隧道电流。',
    variables: [
      { symbol: 'd', meaning: '针尖与样品表面真空间距（nm），是隧穿指数律的核心控参' },
      { symbol: '\\phi', meaning: '材料有效功函数（eV），典型金属约 4–5 eV，决定势垒高度' },
      { symbol: '\\kappa', meaning: '势垒内波函数衰减常数（nm⁻¹），金属真空中约 10 nm⁻¹' },
      { symbol: '\\rho_s(E_F)', meaning: '样品表面费米能级处的局域电子态密度（LDOS，eV⁻¹·m⁻³）' }
    ],
    breakthroughLever: '由于 $2\\kappa \\approx 20\\,\\text{nm}^{-1}$，针尖与表面距离每拉近仅仅 $0.1\\,\\text{nm}$（一个氢原子大小），隧道电流就会飙升将近 $e^2 \\approx 7.4\\text{–}10$ 倍！这种恐怖的指数灵敏度让压电陶瓷伺服反馈轻松分辨出单个原子的起伏轮廓，甚至还能通过偏压脉冲把单个氙原子摆成“量子围栏”。',
    researchTransferKey: '凡是存在强指数衰减响应 $y \\propto e^{-\\alpha x}$ 的物理机制，原本被视为阻碍的「损耗/势垒」反过来可被重塑为超高灵敏度传感器与原子级局域探针。',
    transferExamples: [
      'NAND 闪存（SSD 固态硬盘）：利用福勒-诺德海姆量子隧穿向绝缘浮栅注入/抽离电子，实现断电十年不丢数据',
      '巨磁阻/隧穿磁阻（TMR）硬盘磁头与 MRAM：利用自旋极化电子穿越纳米 MgO 绝缘层的隧穿概率差异读取磁比特',
      '低温扫描隧道谱（STS）：对 $dI/dV$ 求导直接绘出高温超导体与拓扑绝缘体表面的实空间电子能隙分布图'
    ],
    topicIds: ['qm-wave', 'cnd-band'],
    milestoneIds: ['his-schrodinger', 'his-planck'],
    demoType: 'qm_tunneling',
    researchPrompt: '请结合量子隧穿的指数灵敏度与局域态密度公式，解释扫描隧道显微镜（STM）看到的「亮斑」究竟是原子核本身还是表面电子云的局域态密度，并说明如何利用 STS 微分电导谱直接探测超导能隙或马约拉纳零能模。'
  },
  {
    id: 'case-qubit-rabi',
    domainId: 'semiconductor-quantum',
    title: '量子比特布洛赫球操控与拉比振荡门电路',
    subtitle: '以共振微波脉冲精密旋转 SU(2) 态矢量，铸就通用量子逻辑门',
    impactMetric: '单比特量子门保真度突破 99.95% · 支撑百比特级量子处理器与医用 MRI',
    mathCore: 'SU(2) 旋量几何 · 旋波近似 · 拉比振荡与退相干',
    formulaLatex: 'P_{|1\\rangle}(t) = \\frac{\\Omega^2}{\\Omega^2 + \\Delta^2}\\sin^2\\!\\left(\\frac{\\sqrt{\\Omega^2+\\Delta^2}}{2}t\\right) e^{-t/T_2}',
    painPoint: '量子计算需要将脆弱的二能级量子态从 $|0\\rangle$ 精准旋转到任意叠加态 $\\alpha|0\\rangle + \\beta|1\\rangle$，且必须在环境退相干（$T_1, T_2$）抹去相位信息之前的几十纳秒内以极高保真度完成操作。',
    mathAbstraction: '将超导 Transmon、囚禁离子或核自旋的最低两个能级抽象为布洛赫单位球面上的状态矢量 $\\vec{r} = (\\sin\\theta\\cos\\phi, \\sin\\theta\\sin\\phi, \\cos\\theta)$。在共振微波驱动下切入旋转坐标系（旋波近似），复杂的含时薛定谔方程化为态矢量绕有效转轴 $\\vec{\\Omega}_{\\text{eff}} = (\\Omega\\cos\\varphi_d, \\Omega\\sin\\varphi_d, \\Delta)$ 的纯刚体匀速旋转。',
    variables: [
      { symbol: '\\Omega', meaning: '拉比频率（rad/s），正比于微波驱动场振幅，决定量子门翻转速率' },
      { symbol: '\\Delta = \\omega_d - \\omega_0', meaning: '驱动失谐量（rad/s），零失谐时可实现 100% 布居翻转' },
      { symbol: '\\theta, \\phi', meaning: '布洛赫球极角与方位角（rad），完整编码单比特纯态振幅与相对相位' },
      { symbol: 'T_1, T_2', meaning: '能量弛豫时间与横向退相干时间（μs），界定量子线路有效深度窗口' }
    ],
    breakthroughLever: '精确控制微波脉冲的包络面积 $\\int \\Omega(t)\\,dt$ 与载波相位 $\\varphi_d$，就能把任意单比特幺正门翻译成布洛赫球上的几何旋转：$\\pi$ 脉冲实现比特翻转 $X$ 门，$\\pi/2$ 脉冲把 $|0\\rangle$ 推到赤道制备等权叠加态；配合 DRAG 波形整形还可抑制向 $|2\\rangle$ 能级的非绝热泄漏。',
    researchTransferKey: '将高频振荡驱动变换到「共动旋转参考系（Rotating Frame）」剥离快变载波，即可把复杂的含时动力学降维为直观的几何矢量进动与脉冲面积控制问题。',
    transferExamples: [
      '医院核磁共振成像（MRI）：利用射频 $90^\\circ$ / $180^\\circ$ 脉冲操控人体氢质子自旋拉比翻转，借 $T_1/T_2$ 弛豫反差无创成像软组织',
      '光学原子钟拉姆齐干涉（Ramsey Fringe）：用两段间隔自由演化的 $\\pi/2$ 脉冲将频率精度推至 300 亿年误差不超 1 秒',
      '金刚石 NV 色心纳米量子磁力计：通过电子自旋拉比与动态解耦脉冲，在室温下探测单个蛋白质分子的核磁共振谱'
    ],
    topicIds: ['qm-spin', 'qm-hilbert'],
    milestoneIds: ['his-schrodinger', 'his-dirac'],
    demoType: 'bloch_rabi',
    researchPrompt: '请结合布洛赫球与动态解耦（Dynamical Decoupling, 如 CPMG 序列）原理，分析在退相干时间 $T_2$ 受低频 $1/f$ 磁通噪声限制时，周期性插入 $\\pi$ 翻转脉冲为何能像自旋回波一样重聚失相的量子比特相位。'
  },
  {
    id: 'case-qkd-bell',
    domainId: 'semiconductor-quantum',
    title: '墨子号星地量子密钥分发与贝尔破缺防窃听',
    subtitle: '以 2√2 非局域量子关联与不可克隆定理筑起物理法则级绝对保密防线',
    impactMetric: '千公里级星地纠缠分发实测 S > 2.3 · 物理层实时暴露一切窃听企图',
    mathCore: '贝尔纠缠态 · CHSH 不等式违背 · 量子不可克隆',
    formulaLatex: 'S = \\big|E(\\theta_1,\\theta_2) - E(\\theta_1,\\theta_2\') + E(\\theta_1\',\\theta_2) + E(\\theta_1\',\\theta_2\')\\big| \\xrightarrow{\\text{QM}} 2\\sqrt{2} > 2',
    painPoint: '经典公钥密码（RSA/ECC）的安全性建立在“大数分解算得慢”的计算复杂度假设之上，一旦大规模容错量子计算机运行 Shor 算法，今日拦截存档的经典密文将在未来被瞬间破解。',
    mathAbstraction: '在卫星或光纤节点制备偏振最大纠缠光子对 $|\\Psi^-\\rangle = (|HV\\rangle - |VH\\rangle)/\\sqrt{2}$ 并分别送往相距千公里的 Alice 与 Bob。双方独立随机选择测量基角，抽样比对关联函数 $E(\\theta_a,\\theta_b) = -V\\cos[2(\\theta_a - \\theta_b)]$ 并计算 CHSH 统计量 $S$。',
    variables: [
      { symbol: 'S_{\\text{CHSH}}', meaning: '贝尔-CHSH 关联组合值（无量纲），经典上限 2，量子极限 2√2 ≈ 2.828' },
      { symbol: '\\theta_a, \\theta_b', meaning: '通信双方独立随机切换的偏振分析器测量角度（rad）' },
      { symbol: 'V', meaning: '量子态干涉可见度（0..1），退相干或窃听都会导致 V 下降' },
      { symbol: 'QBER', meaning: '量子比特误码率（%），超过约 11% 时判定信道不安全并立即中止成码' }
    ],
    breakthroughLever: '量子纠缠具有严格的「单配性」（Monogamy of Entanglement）：如果窃听者 Eve 试图复制或拦截测量光子以窃取密钥，不可避免地会破坏 Alice 与 Bob 之间的纯态纠缠，使可见度 $V$ 暴跌、$S$ 跌破经典红线 $2$（或误码率飙升）——防窃听不再依赖算力赌注，而是直接由量子力学公理背书！',
    researchTransferKey: '将“被动依赖计算难度”的安全假设升级为“任何观测介入必然改变系统物理守恒量/统计违背度”的主动物理检测范式，可实现设备无关的可验证信任。',
    transferExamples: [
      '设备无关量子随机数发生器（DI-QRNG）：只要实测违背贝尔不等式 $S>2$，即可在数学上绝对担保输出比特流具备不可预测的真随机性',
      '量子隐形传态与量子中继网络：利用贝尔态测量与纠缠交换，将脆弱量子态无损接力至洲际尺度的未来量子互联网',
      '量子盲计算（Blind Quantum Computing）：允许用户把计算任务托付给不可信的远程量子云算力，同时从物理层隐藏输入数据与算法电路'
    ],
    topicIds: ['qm-entangle', 'qm-spin', 'prt-qft'],
    milestoneIds: ['his-bell-ligo', 'his-schrodinger'],
    demoType: 'bell_chsh',
    researchPrompt: '请结合 E91 协议中的贝尔不等式检测与 BB84 协议的基矢比对机制，讨论卫星自由空间链路与光纤量子中继在克服光子信道指数损耗上的互补路线，以及“端到端设备无关 QKD（DI-QKD）”的实验门槛。'
  },
  {
    id: 'case-spintronics-gmr',
    domainId: 'semiconductor-quantum',
    title: '巨磁阻（GMR）自旋阀硬盘读头与 MRAM 非易失磁性内存',
    subtitle: '把电子内禀自旋极化变成纳米级电阻开关，撬动大数据存储密度千倍暴涨',
    impactMetric: '硬盘面密度跃升超 1000 倍 · STT-MRAM 实现纳秒级读写与断电零数据丢失',
    mathCore: '自旋相关散射 · 莫特二电流模型 · 隧穿磁阻（TMR）与自旋转移力矩',
    formulaLatex: '\\mathrm{GMR} = \\frac{R_{\\text{AP}} - R_{\\text{P}}}{R_{\\text{P}}} = \\frac{(r_\\downarrow - r_\\uparrow)^2}{4 r_\\uparrow r_\\downarrow}, \\qquad \\mathrm{TMR} = \\frac{2 P_1 P_2}{1 - P_1 P_2}',
    painPoint: '20 世纪 90 年代，传统磁感应硬盘读头面临严峻瓶颈：磁比特尺寸越缩越小，单个磁畴发出的杂散磁场微弱到连各向异性磁阻（AMR，变化率仅 2%）都无法分辨；与此同时，DRAM 内存断电即失且刷新功耗居高不下。',
    mathAbstraction: '费尔与格林贝格将两层纳米级铁磁薄膜用 1–2 纳米非磁金属（GMR）或 MgO 晶态绝缘层（TMR）隔开构成「自旋阀」：一层磁化方向被反铁磁钉扎锁死（参考层），另一层随外部微弱磁场自由转动（自由层）。按莫特二电流模型，自旋向上与向下电子沿独立通道输运，两层磁化平行时多数自旋一路畅通呈现极低电阻 $R_P$，反平行时两个通道均遭遇强散射（或隧穿态密度失配）使电阻骤升至 $R_{AP}$！',
    variables: [
      { symbol: 'R_P, R_{AP}', meaning: '两铁磁层磁化平行与反平行时的器件电阻（Ω），反差直接决定读出信噪比' },
      { symbol: 'P_1, P_2', meaning: '两铁磁电极在费米面处的电子自旋极化率（0..1），晶态 MgO 结 TMR 可超 600%' },
      { symbol: '\\lambda_{\\text{sf}}', meaning: '自旋扩散/弛豫长度（nm），夹层厚度必须远小于 λ_sf 才能保持自旋记忆' },
      { symbol: '\\vec{\\tau}_{\\text{STT}}', meaning: '自旋转移力矩（N·m），用极化电流直接角动量翻转自由层磁矩，实现纯电写入 MRAM' }
    ],
    breakthroughLever: '把信息载体从电子的「标量电荷」拓展至「矢量自旋」：GMR/TMR 自旋阀将微弱磁场转化出高达数十至数百个百分点的剧烈电阻跳变，直接引爆个人电脑与云计算数据中心的 TB 级存储时代；更进一步，利用自旋转移力矩（STT）与自旋轨道力矩（SOT）用纯电流直接翻转纳米磁矩，铸就兼具 SRAM 纳秒速度与闪存非易失性的新一代磁性随机存储器（MRAM）！',
    researchTransferKey: '当既有物理自由度（如电荷）逼近热噪声与微缩极限时，发掘同一微观粒子尚未被利用的「内禀量子自由度」（如自旋、能谷 Valley、轨道角动量）往往能开启全新的低功耗器件赛道。',
    transferExamples: [
      '汽车与工业高灵敏度 TMR 磁角/电流传感器：以极低功耗精确监测新能源汽车逆变器千安级相电流与无刷电机转子角',
      '斯格明子（Skyrmion）拓扑自旋赛道内存：利用纳米级拓扑涡旋磁结构低电流驱动迁移，探索超高密度存算一体器件',
      '反铁磁自旋电子学（Antiferromagnetic Spintronics）：利用太赫兹共振频率与零杂散场特性，迈向抗强磁干扰的超快自旋逻辑芯片'
    ],
    topicIds: ['cnd-mott-spin', 'qm-spin', 'cnd-band'],
    milestoneIds: ['his-transistor', 'his-bcs'],
    demoType: 'mott_spintronics',
    researchPrompt: '请从莫特二电流并联电阻模型推导出为何 MgO 晶体势垒中的对称性滤波（$\\Delta_1$ 能带相干隧穿）能使 TMR 比率远超无定形 Al₂O₃ 势垒的 Jullière 极限，并对比 STT-MRAM 与 SOT-MRAM 在读写隔离与翻转能耗上的物理优劣。'
  },

  // ==================== 2. OPTICS & ELECTROMAGNETISM (4) ====================
  {
    id: 'case-mri-squid',
    domainId: 'optics-em',
    title: '超导 SQUID 脑磁仪与量子电压基准',
    subtitle: '以单个磁通量子 h/(2e) 为刻度，倾听大脑皮层飞特斯拉级微弱磁场',
    impactMetric: '磁场探测灵敏度达 10⁻¹⁵ T（地磁场的百亿分之一）· 电压国际标准复现精度 10⁻¹⁰',
    mathCore: 'BCS 宏观波函数 · 约瑟夫森相位隧道 · 磁通量子化',
    formulaLatex: 'I_c(\\Phi) = 2I_0\\left|\\cos\\!\\left(\\frac{\\pi \\Phi}{\\Phi_0}\\right)\\right|, \\qquad \\Phi_0 = \\frac{h}{2e} \\approx 2.07\\times 10^{-15}\\,\\text{Wb}',
    painPoint: '人类大脑神经元同步放电产生的脑磁信号（MEG）仅几十飞特斯拉（$10^{-14}\\,\\text{T}$），比医院铁门开关或地球磁场噪声弱近十亿倍；传统感应线圈与霍尔探头在热噪声淹没下彻底失明。',
    mathAbstraction: '将两个纳米级约瑟夫森结并联在同一个超导闭环上构成直流超导量子干涉仪（DC-SQUID）。环内电子库珀对共享单一宏观量子波函数 $\\Psi = \\sqrt{n_s}e^{i\\theta}$，阿哈罗诺夫-玻姆磁通相位强制两结相位差之差锁定为 $\\varphi_1 - \\varphi_2 = 2\\pi\\Phi/\\Phi_0$，于是双支路超导电流像杨氏双缝光波一样发生宏观量子干涉！',
    variables: [
      { symbol: '\\Phi', meaning: '穿过超导环路的外部磁通量（Wb），为待测微弱磁场与环面积乘积' },
      { symbol: '\\Phi_0 = h/(2e)', meaning: '超导磁通量子（2.0678×10⁻¹⁵ Wb），决定干涉条纹的天然绝对刻度' },
      { symbol: 'I_c', meaning: '双结环路最大无阻超导临界电流（μA），随外磁通呈余弦模周期振荡' },
      { symbol: 'V_J = hf/(2e)', meaning: '交流约瑟夫森夏皮罗台阶电压（V），将微波频率直接锁死为量子电压基准' }
    ],
    breakthroughLever: '把一个极其微小的基本物理常数 $\\Phi_0 = h/(2e)$ 变成可宏观读出的干涉条纹周期，配合磁通锁定反馈环（FLL）可分辨 $10^{-6}\\,\\Phi_0$ 的相位微变——由此不仅能无创毫秒级实时追踪人脑癫痫病灶与语言认知皮层活动，还能在地球物理勘探与暗物质轴子搜寻中大显身手。',
    researchTransferKey: '用「宏观量子相干态 + 双路径环形干涉」将自然基本常数（$h, e$）直接转化为超高精度物理量尺，是现代量子精密计量（Quantum Metrology）的黄金法则。',
    transferExamples: [
      '超导量子计算 Transmon 与磁通量子比特：将约瑟夫森结与电容/电感集成，构造可控非线性人工原子',
      '国际单位制（SI）量子电压基准：向数万只串联约瑟夫森结阵列照射精准微波，以仅含 $h/2e$ 的量子台阶校准全球伏特标准',
      '超导纳米线单光子探测器（SNSPD）：利用接近临界电流的超导薄膜吸收单颗红外光子失超，实现 98%+ 探测效率支撑深空激光通信'
    ],
    topicIds: ['cnd-super', 'em-gauge', 'cnd-phonon'],
    milestoneIds: ['his-bcs', 'his-maxwell'],
    demoType: 'josephson_squid',
    researchPrompt: '请比较超导 SQUID 磁力计（需液氦低温）与新兴无自旋交换弛豫原子磁力计（OPM-SERF，室温可穿戴）在脑磁图（MEG）探测灵敏度、空间分辨率与临床部署成本上的物理权衡。'
  },
  {
    id: 'case-ligo-interferometer',
    domainId: 'optics-em',
    title: 'LIGO 激光干涉仪与亚质子尺度精密测距',
    subtitle: '将 4 公里臂长化作百倍谐振光尺，捕捉 10⁻¹⁹ 米时空微颤',
    impactMetric: '相对长度应变分辨 10⁻²¹ · 相当于测出日地距离变动一根头发丝的万分之一',
    mathCore: '迈克尔逊相干干涉 · 法布里-珀罗谐振腔 · 量子压缩光',
    formulaLatex: '\\Delta\\phi = \\frac{4\\pi}{\\lambda}\\cdot \\mathcal{F}_{\\text{eff}}\\,\\Delta L, \\qquad \\delta L_{\\text{SQL}} = \\sqrt{\\frac{\\hbar L^2}{m\\,\\omega^2}}',
    painPoint: '宇宙深处双黑洞并合抵达地球时的引力波应变仅 $h = \\Delta L/L \\sim 10^{-21}$，即便建起 $4\\,\\text{km}$ 长臂，两臂长度差也仅 $4\\times 10^{-18}\\,\\text{m}$（不到质子直径的千分之一），远远淹没在地震振动、镜面分子热布朗运动与光子散粒噪声之中。',
    mathAbstraction: '在经典迈克尔逊正交双臂干涉仪中嵌入高精细度法布里-珀罗光学谐振腔，让 $1064\\,\\text{nm}$ 红外激光在超抛光熔融石英镜间往返反射约 300 次，将有效臂长拉长至上千公里；工作点锁在“暗条纹”附近，仅当两臂因引力波一伸一缩产生微小相位差 $\\Delta\\phi$ 时，暗端口才漏出与应变严格成正比的光脉冲。',
    variables: [
      { symbol: '\\lambda', meaning: '稳频 Nd:YAG 探测激光波长（1064 nm），构成相位计量基尺' },
      { symbol: 'L', meaning: '正交真空干涉臂物理长度（4000 m），直接线性放大时空应变 ΔL = hL' },
      { symbol: '\\mathcal{F}_{\\text{eff}}', meaning: '法布里-珀罗腔有效折叠放大因子（~280），大幅提升相位响应斜率' },
      { symbol: 'S_h(f)', meaning: '探测器等效振幅谱密度（Hz⁻¹/²），在 100 Hz 黄金频窗低至 ~10⁻²³/√Hz' }
    ],
    breakthroughLever: '通过「多级主动被动悬摆隔震（抑制低频地脉动）+ 超高功率激光循环（压低高频光子散粒噪声）+ 暗端口注入量子压缩真空态（绕开标准量子极限）」三重物理协同，人类首次在宏观 40 kg 反射镜上驾驭海森堡不确定性关系，把 1887 年的迈克尔逊干涉仪炼成了聆听宇宙黑洞碰撞的巨耳。',
    researchTransferKey: '面对极微弱信号测量，采用「差分共模抑制（双臂相减）+ 谐振多次累积（光学/电学高 Q 腔）+ 零点暗场偏置」三板斧，可将信噪比推高数个数量级。',
    transferExamples: [
      '光刻机双频激光干涉工件台：实时追踪晶圆平台亚纳米级定位误差，保障极紫外多重曝光套刻精度',
      '光学相干断层扫描（OCT）：利用低相干迈克尔逊干涉在眼科与心血管实现微米级无创活体三维切片成像',
      '激光陀螺仪与萨格奈克（Sagnac）光纤惯导：利用顺逆时针光程差测量载体绝对角速度，支撑民航客机与航天器自主导航'
    ],
    topicIds: ['em-optics', 'rel-gw', 'mec-osc'],
    milestoneIds: ['his-michelson', 'his-bell-ligo', 'his-maxwell'],
    demoType: 'interferometry',
    researchPrompt: '请绘制 LIGO 噪声预算曲线的主要物理极限来源——低频地震噪声、中频反射镜镀膜热布朗噪声与高频光子散粒/辐射压量子噪声，并说明下一代爱因斯坦望远镜（ET）为何计划采用地下深井 + 低温硅镜设计。'
  },
  {
    id: 'case-antenna-radar',
    domainId: 'optics-em',
    title: '相控阵雷达、5G 波束赋形与电磁波传播',
    subtitle: '以麦克斯韦辐射偶极子阵列相位编排，实现无机械转动的电子敏捷扫描',
    impactMetric: '微秒级电磁波束电子偏转 · 支撑 5G 大规模 MIMO、星链相控阵与气象预警雷达',
    mathCore: '麦克斯韦波动方程 · 偶极子远场辐射 · 阵列因子相干叠加',
    formulaLatex: 'AF(\\theta) = \\sum_{n=0}^{N-1} e^{i n (k d \\sin\\theta - \\Delta\\psi)}, \\qquad \\sin\\theta_0 = \\frac{\\Delta\\psi}{kd}',
    painPoint: '传统抛物面雷达靠笨重的电机旋转锅盖来扫描天空，转速受机械惯性限制（数秒一圈），一次只能凝视一个方向，无法同时追踪数百架高速飞行器或为密集人群定向精准投送 5G 高频毫米波信号。',
    mathAbstraction: '将天线拆解为二维平面上按半波长间距 $d \\approx \\lambda/2$ 排布的成百上千个微带电磁偶极子阵元。根据麦克斯韦方程线性叠加原理，每个阵元发射球面辐射波，只要通过移相器对相邻阵元施加线性递增相位延迟 $\\Delta\\psi$，所有子波便只在满足 $kd\\sin\\theta_0 = \\Delta\\psi$ 的单一方向同相叠加成尖锐主瓣，而在其他方向相消熄灭。',
    variables: [
      { symbol: 'd', meaning: '相邻天线阵元间距（m），通常取 ≤ λ/2 以避免空间混叠栅瓣' },
      { symbol: '\\Delta\\psi', meaning: '相邻阵元电子移相步进角（rad），纯电控毫秒内改变波束指向 θ₀' },
      { symbol: 'N', meaning: '阵元总数（无量纲），主瓣角宽度 Δθ ≈ λ/(Nd)，阵列越大波束越尖锐' },
      { symbol: '\\vec{S} = \\vec{E}\\times\\vec{H}', meaning: '远场坡印廷辐射能流矢量（W/m²），相干叠加使主瓣峰值功率提升 N² 倍' }
    ],
    breakthroughLever: '把物理上的「机械转动方向」映射为电磁波前的「数字相位梯度」，彻底消除了机械惯性瓶颈：同一块平板相控阵芯片既能在微秒内电子跳频扫描全空域，又能通过数字权重同时生成数十道互不干扰的独立波束精准对准每位终端用户（Massive MIMO）。',
    researchTransferKey: '任何遵循线性波动方程的场（电磁波、声波、地震波、电子物质波），均可通过离散发射阵列的相位与权重编程实现空间能量聚焦、零点抗干扰与超快波束成形。',
    transferExamples: [
      '医学相控阵超声成像与聚焦超声无创消融（HIFU）：精准调控超声阵元延迟，将声能穿透健康组织聚焦于体内深层肿瘤',
      '事件视界望远镜（EHT）甚长基线干涉：把遍布全球的射电望远镜用原子钟相位同步，合成一台口径相当于整个地球的虚拟巨眼拍下黑洞照片',
      '光学超表面（Metasurface）平板透镜：用亚波长纳米天线阵列按需定制相位剖面，把厚重玻璃镜头压薄成微米级超薄芯片'
    ],
    topicIds: ['em-maxwell', 'rel-tensor'],
    milestoneIds: ['his-maxwell', 'his-faraday'],
    demoType: 'em_wave',
    researchPrompt: '请从相控阵阵列因子公式推导出「为何阵元间距超过半波长 $\\lambda/2$ 会出现虚警栅瓣（Grating Lobes）」，并对比电磁空间采样定理与时间域奈奎斯特采样定理的数学同构性。'
  },
  {
    id: 'case-electrostatic-trap',
    domainId: 'optics-em',
    title: '保罗射频离子阱与静电多极场精密囚禁',
    subtitle: '用旋转交变四极电势绕开恩绍定理禁令，在真空中凌空悬浮单颗原子',
    impactMetric: '单离子囚禁寿命超数月 · 离子阱量子比特两比特门保真度达 99.9%',
    mathCore: '拉普拉斯电势 · 恩绍鞍点定理 · 赝势动态稳定',
    formulaLatex: '\\Phi(x,y,t) = \\frac{U_0 + V_0\\cos(\\Omega t)}{2r_0^2}(x^2 - y^2), \\qquad \\Psi_{\\text{eff}} = \\frac{q^2 |\\nabla \\Phi_0|^2}{4m\\Omega^2}',
    painPoint: '想研究单个离子的量子态或精确称量蛋白质大分子质荷比，必须把它悬浮在超高真空中彻底隔绝容器器壁碰撞。但拉普拉斯方程 $\\nabla^2\\Phi=0$ 锁死了恩绍定理：任何静电场在三维无源空间都只能形成马鞍面，粒子沿一个方向稳定就必然沿垂直方向滑落逃逸！',
    mathAbstraction: '沃尔夫冈·保罗施展了物理学最灵巧的破局术——既然静态马鞍面在一个轴向下凹、另一个轴向上凸，那就给四极金属电极施加兆赫兹交变射频电压 $V_0\\cos(\\Omega t)$ 让马鞍面高速翻转！只要翻转频率快于离子滚落速度（满足马修微分方程稳定区），带电离子在非均匀高频场中所受的时间平均有质动力恰好指向场强为零的中心，等价于陷入一个三维全方位稳定的谐振子「赝势井」$\\Psi_{\\text{eff}}$。',
    variables: [
      { symbol: '\\Phi(x,y,t)', meaning: '双曲四极电极产生的交变电势场（V），每一瞬时均严格满足 ∇²Φ = 0' },
      { symbol: '\\Omega', meaning: '射频囚禁驱动角频率（rad/s，典型数十 MHz），决定马鞍翻转速率' },
      { symbol: 'q/m', meaning: '被囚禁离子的荷质比（C/kg），决定其是否落入马修方程稳定区' },
      { symbol: '\\Psi_{\\text{eff}}', meaning: '快变电场时间平均产生的有效有质动赝势（J），形成三维稳定势阱' }
    ],
    breakthroughLever: '把「静力学不可能（恩绍定理）」升维到「高频动力学时间平均稳态」，不仅让单颗 ${}^{171}\\text{Yb}^+$ 或 ${}^{40}\\text{Ca}^+$ 离子像珍珠串一样整齐悬浮在真空中供激光冷却与量子门操控，还直接造就了现代生物医药实验室标配的四极杆质谱仪——通过微调交直流电压比精准筛出唯一稳定通过的特定质荷比分子。',
    researchTransferKey: '当静态势场受限于守恒定理或几何拓扑无法形成稳定极小值时，引入「高频周期调制」构造时间平均有效势（类似卡皮察倒立摆与保罗阱），常能化绝境为坦途。',
    transferExamples: [
      '强聚焦同步加速器（如 LHC）：用交变聚焦/散焦四极磁铁交替排列，实现近光速质子束百公里稳定聚焦不发散',
      '生命科学质谱蛋白质组学（Q-TOF / Orbitrap）：借四极射频稳定边界实现百万分之一质量精度的多肽与药物分子鉴定',
      '光学光镊与光晶格：利用聚焦激光高频电场的偶极梯度力悬浮操控活细胞、DNA 分子与超冷中性原子阵列'
    ],
    topicIds: ['em-fields', 'mec-osc'],
    milestoneIds: ['his-faraday'],
    demoType: 'em_dipole',
    researchPrompt: '请类比倒立单摆高频垂直振动变稳定的“卡皮察摆（Kapitza Pendulum）”与保罗离子阱的马修方程稳定区，推导高频快速振荡如何产生正比于场强梯度平方的时间平均有效势 $\\Psi_{\\text{eff}}$。'
  },
  {
    id: 'case-fiber-laser',
    domainId: 'optics-em',
    title: '飞秒光频梳、掺铒光纤激光器与光晶格原子钟',
    subtitle: '以百万根等间距相干激光齿牙搭建齿轮箱，直接数清每秒 500 万亿次光波振荡',
    impactMetric: '光学原子钟 300 亿年误差不足 1 秒 · 掺铒光纤放大器托起全球每秒百 Tbps 跨洋互联网',
    mathCore: '受激辐射粒子数反转 · 光学腔锁模纵模 · 非线性倍频自参考',
    formulaLatex: 'f_n = n\\,f_{\\text{rep}} + f_{\\text{ceo}}, \\qquad f_{\\text{rep}} = \\frac{c}{2n_g L}',
    painPoint: '可见光的振荡频率高达 $5\\times 10^{14}\\,\\text{Hz}$，比全球最快的硅基电子晶体管还要快上十万倍——电子电路根本跟不上光波的脚步，长期以来人类无法直接用电子计数器去“数”原子光学跃迁频率；同时跨洋海底光缆每百公里光强衰减百倍，中继电再生极其昂贵笨重。',
    mathAbstraction: '在掺铒（$\\text{Er}^{3+}$）或钛宝石激光谐振腔内，通过泵浦实现粒子数反转并在宽增益谱中锁定上百万个等间距纵模的相对相位（锁模），时域上输出脉宽仅几十飞秒（$10^{-15}\\,\\text{s}$）的脉冲列车，频域上则化作一把齿距严格等于重复频率 $f_{\\text{rep}}$ 的「光学频率梳」$f_n = n f_{\\text{rep}} + f_{\\text{ceo}}$！再用光子晶体光纤非线性展宽倍频做 $f\\text{–}2f$ 拍频自参考，一把锁定载波包络偏移 $f_{\\text{ceo}}$，直接把光频精确下变频到微波电子学可数频段。',
    variables: [
      { symbol: 'f_{\\text{rep}}', meaning: '飞秒脉冲重复频率（MHz–GHz），即频域光频梳相邻梳齿的绝对等间距' },
      { symbol: 'f_{\\text{ceo}}', meaning: '载波包络偏移频率（Hz），由腔内色散引起，经非线性倍频 f–2f 拍频实时锁死' },
      { symbol: 'g_{\\text{th}}', meaning: '谐振腔激射阈值增益（m⁻¹），决定粒子数反转启动相干受激放大的拐点' },
      { symbol: '\\Delta\\nu / \\nu_0', meaning: '光晶格时钟相对频率稳定度（~10⁻¹⁹），较传统铯微波原子钟跃升四个数量级' }
    ],
    breakthroughLever: '激光受激辐射与非线性光学联手造就了两大现代奇迹：一方面，掺铒光纤放大器（EDFA）在 $1550\\,\\text{nm}$ 通信窗口无需光电转换即可直接全光相干放大数十路波分复用信号，彻底引爆全球宽带互联网；另一方面，飞秒光频梳充当 $10^6:1$ 无滑动光学齿轮箱，将锶/镱光晶格原子钟的超高频滴答声精准传递给射频计数器，让人类能用“时钟快慢”直接测量地球一厘米海拔的引力红移！',
    researchTransferKey: '利用傅里叶对偶关系「时域超短周期脉冲串 $\\leftrightarrow$ 频域超宽等距精密标尺」，配合非线性混频自参考锁相，可在跨越六个数量级的频段间建立零漂移的绝对相位桥接。',
    transferExamples: [
      '天文光谱仪「天文光频梳」定标：以 $1\\,\\text{cm/s}$ 级视向速度精度搜寻类地系外行星引起恒星的微弱引力摆动',
      '双光梳分子指纹光谱仪：微秒内同时扫描数万条温室气体或呼气疾病标志物分子吸收谱线，无需任何机械扫描部件',
      '片上集成微腔孤子光频梳（Kerr Microcomb）：将桌面级飞秒激光器微缩进毫米级氮化硅光子芯片，赋能激光雷达与光互连算力集群'
    ],
    topicIds: ['em-laser', 'em-optics', 'qm-hydrogen'],
    milestoneIds: ['his-laser', 'his-schrodinger'],
    demoType: 'laser_cavity',
    researchPrompt: '请结合傅里叶变换关系与克尔非线性自相位调制，推演 $f\\text{–}2f$ 自参考干涉仪如何利用倍频齿 $2f_n = 2n f_{\\text{rep}} + 2f_{\\text{ceo}}$ 与高阶齿 $f_{2n} = 2n f_{\\text{rep}} + f_{\\text{ceo}}$ 拍频精确提纯 $f_{\\text{ceo}}$，并说明为何光频梳需要跨越至少一个倍频程的光谱宽度。'
  },
  // ==================== 3. ENERGY, THERMO & FUSION (4) ====================
  {
    id: 'case-carnot-engine',
    domainId: 'energy-thermo',
    title: '燃气-蒸汽联合循环发电与热泵卡诺极限',
    subtitle: '以高低温熵差编织梯级能量利用，向热力学第二定律极限逼近',
    impactMetric: '现代联合循环电厂热效率突破 64% · 热泵供暖能效比 COP 达 3.5–5.0',
    mathCore: '卡诺循环 · 克劳修斯熵增 · 梯级热功转换',
    formulaLatex: '\\eta_{\\text{Carnot}} = 1 - \\frac{T_C}{T_H}, \\qquad \\mathrm{COP}_{\\text{heat}} = \\frac{T_H}{T_H - T_C}',
    painPoint: '全球约 70% 一次能源仍需经由热功转换转化为电力与推进力；传统单级燃煤蒸汽轮机受限于锅炉金属耐温上限（$~870\\,\\text{K}$），大量高温燃烧火用（Exergy）在传热温差中被不可逆熵增白白吞噬，发电效率长期卡在 35%–40%。',
    mathAbstraction: '将任何热机抽象为在温度-熵（$T\\text{-}S$）平面上闭合的循环面积 $\\oint T\\,dS = W_{\\text{net}}$。根据卡诺定理，决定效率上限的不是燃料热值，而是吸热平均温度 $T_H$ 与排热平均温度 $T_C$ 之比：想把更多热能转化为机械功，必须一边用单晶高温合金把进气口 $T_H$ 推向 $1900\\,\\text{K}$，一边将燃气轮机 $900\\,\\text{K}$ 的高温尾气导入余热锅炉驱动二次蒸汽轮机，填满整个 $T\\text{-}S$ 卡诺矩形！',
    variables: [
      { symbol: 'T_H', meaning: '高温热源绝对温度（K），燃气轮机透平前温可达 ~1900 K' },
      { symbol: 'T_C', meaning: '低温冷源绝对温度（K），受环境大气/冷却水制约约 300 K' },
      { symbol: '\\Delta S_{\\text{gen}}', meaning: '循环不可逆熵产（J/K），每一单位熵产直接扣除 T_C·ΔS_gen 的可用功' },
      { symbol: '\\mathrm{COP}', meaning: '逆卡诺热泵性能系数（无量纲），以 1 份电能搬运 4 份环境低温热' }
    ],
    breakthroughLever: '逆向运行卡诺循环更带来反直觉的节能奇迹——热泵并非像电热丝那样用高品位电能“硬烧”出 1 份热量（效率上限 100%），而是利用温差杠杆从室外低温空气中把 3–4 份环境热“泵”进室内！同样的 $T\\text{-}S$ 熵平衡法则，一边指导电厂梯级发电突破 64% 效率，一边让建筑供暖碳排放直降七成。',
    researchTransferKey: '在任何能量或信息转化系统中，先算出理想可逆极限（如卡诺效率、香农限、兰道尔极限），再逐环节审计「不可逆损失/熵产」发生于何处，即可精准锁定工程突破的最高杠杆点。',
    transferExamples: [
      '超临界二氧化碳（sCO₂）布雷顿循环：利用临界点附近高密度低压缩功特性，将核电与聚光太阳能热机体积缩小至十分之一',
      '电动汽车二氧化碳热泵热管理系统：在 $-20^\\circ\\text{C}$ 严寒下以高 COP 为电池与座舱协同控温，挽回冬季 25%+ 续航里程',
      '可逆计算与低功耗芯片架构：逼近兰道尔信息擦除热耗下限 $k_B T\\ln 2$，探索绝热逻辑电路缓解 AI 智算中心百兆瓦散热危机'
    ],
    topicIds: ['thm-laws', 'thm-boltzmann'],
    milestoneIds: ['his-carnot'],
    demoType: 'carnot_engine',
    researchPrompt: '请结合卡诺定理与“火用（Exergy）”分析框架，解释为何把 1000°C 的天然气火焰直接用来烧 60°C 的生活热水在热力学上是极大的品位浪费（尽管第一定律效率高达 95%），并对比热电联产（CHP）与热泵方案的熵产差异。'
  },
  {
    id: 'case-tokamak-fusion',
    domainId: 'energy-thermo',
    title: 'ITER / EAST 托卡马克核聚变与劳森点火判据',
    subtitle: '以螺旋超导磁笼悬浮 1.5 亿度等离子体，追逐终极清洁能源圣杯',
    impactMetric: '每克氘氚燃料释放相当于 8 吨石油能量 · 零碳排放且燃料取自海水几乎无限',
    mathCore: '核结合能质量亏损 · 伽莫夫隧穿 · 劳森三重积与磁约束',
    formulaLatex: 'n\\,T\\,\\tau_E \\ge \\frac{12\\,k_B T^2}{\\langle\\sigma v\\rangle E_\\alpha} \\approx 3\\times 10^{21}\\,\\text{keV}\\cdot\\text{s}\\cdot\\text{m}^{-3}',
    painPoint: '要让带正电的氘核与氚核克服库仑静电斥力发生核聚变，必须将其加热到 $1.5\\times 10^8\\,\\text{K}$（太阳核心温度的十倍）；地球上没有任何固体容器能扛住上亿度高温，一旦触壁等离子体会瞬间冷却熄火并熔毁第一壁。',
    mathAbstraction: '将极高温完全电离的氘氚气体视作遵循磁流体平衡 $\\nabla P = \\vec{J}\\times\\vec{B}$ 的导电流体，利用环形超导线圈（环向场）与等离子体自身感应电流（极向场）编织出螺旋嵌套的「磁面笼子」，迫使带电粒子沿磁力线做拉莫尔回旋运动而不碰触器壁。整座反应堆能否实现能量净增益（$Q>1$ 乃至自持燃烧点火），全部凝结为密度 $n$、离子温度 $T$ 与能量约束时间 $\\tau_E$ 的劳森三重积。',
    variables: [
      { symbol: 'n', meaning: '等离子体离子数密度（m⁻³），托卡马克典型运行区约 10²⁰ m⁻³' },
      { symbol: 'T', meaning: '核心离子温度（keV，1 keV ≈ 1.16×10⁷ K），D-T 聚变最优窗为 14–20 keV' },
      { symbol: '\\tau_E', meaning: '能量约束时间（s），表征磁笼锁住热能对抗湍流输运泄漏的持久力' },
      { symbol: 'Q = P_{\\text{fus}}/P_{\\text{aux}}', meaning: '聚变能量增益因子（无量纲），ITER 目标 Q ≥ 10，自持点火对应 Q → ∞' }
    ],
    breakthroughLever: '在 $15\\,\\text{keV}$ 温度附近，氘氚反应截面借助量子共振与伽莫夫隧穿迎来巨大峰值，使得劳森点火门槛降到所有聚变燃料最低点；而新近崛起的高温超导（REBCO）紧凑强场托卡马克将磁场 $B$ 翻倍，借助聚变功率密度 $P_{\\text{fus}} \\propto \\beta^2 B^4$ 的四次方缩放红利，有望把反应堆体积压缩一个数量级！',
    researchTransferKey: '当核心性能目标受限于多个竞争物理量乘积（如 $nT\\tau_E$）时，借助强标度指数（如 $B^4$）与非线性共振峰窗口选择最佳工作点，往往能实现系统工程尺度的指数级缩减。',
    transferExamples: [
      '高温超导强场磁共振成像与粒子对撞机二极磁铁：借 $B^2$ 磁压与强偏转能力大幅缩小医疗与科研大装置占地',
      '仿星器（Wendelstein 7-X）三维扭曲磁面优化：用超级计算机求解三维 MHD 平衡消除等离子体大破裂风险，实现稳态连续运行',
      '太空磁等离子体可变比冲火箭（VASIMR）：借射频加热等离子体与磁喷管膨胀，将火星航程缩短至数月级'
    ],
    topicIds: ['prt-nuclear', 'ast-plasma', 'rel-special', 'ast-stellar'],
    milestoneIds: ['his-einstein-sr', 'his-yangmills'],
    demoType: 'fusion_tokamak',
    researchPrompt: '请从能量平衡与格林瓦尔德密度极限（Greenwald Limit）出发，分析为何强磁场 $B$ 对紧凑型托卡马克（如 SPARC / BEST）具有 $P_{\\text{fus}} \\propto B^4$ 的巨大优势，同时剖析强场带来的线圈洛伦兹电磁应力与偏滤器极高热负荷瓶颈。'
  },
  {
    id: 'case-ising-ferro',
    domainId: 'energy-thermo',
    title: '磁存储居里相变、伊辛机与量子退火优化',
    subtitle: '把自旋集体寻优的能量景观转化为铁磁存储读写与 NP 难问题求解器',
    impactMetric: '热辅助磁记录（HAMR）突破 30 TB 硬盘容量 · 光学/超导伊辛机毫秒级求解万变量组合优化',
    mathCore: '二维伊辛哈密顿量 · 居里临界相变 · 能量极小化退火',
    formulaLatex: 'H(\\vec{s}) = -\\sum_{i<j} J_{ij} s_i s_j - \\sum_i h_i s_i, \\qquad s_i \\in \\{-1, +1\\}',
    painPoint: '一方面，硬盘磁畴微缩到纳米级后遇到「超顺磁极限」——常温热涨落就能把磁比特随机翻掉，而换用超高矫顽力材料又让磁头写不动数据；另一方面，物流排班、芯片布线与金融投资组合等 NP-hard 组合优化问题在经典 CPU 上面临指数级组合爆炸。',
    mathAbstraction: '铁磁体中亿万原子自旋的微观博弈被极简地抽象为伊辛哈密顿量：交换耦合 $J_{ij}$ 惩罚相邻自旋反号，外场 $h_i$ 施加局部偏置。在居里温度 $T_c$ 以下系统处于深度有序铁磁态（数据稳如磐石）；一旦激光瞬间将局部加热至略高于 $T_c$，磁矩软化归零极易翻转写入，毫秒冷却后立刻锁死新状态（HAMR 技术）。更绝妙的是，绝大多数 NP-hard 组合优化问题均可精确映射为寻找带阻挫耦合矩阵 $J_{ij}$ 的伊辛自旋基态！',
    variables: [
      { symbol: 's_i \\in \\{\\pm 1\\}', meaning: '第 i 个晶格格点自旋（无量纲），既代表磁矩朝向也对应二元决策变量' },
      { symbol: 'J_{ij}', meaning: '自旋间交换耦合强度（J），正值铁磁对齐，负值反铁磁阻挫' },
      { symbol: 'T / T_c', meaning: '约化温度（无量纲），跨越 1.0 时磁化率与关联长度呈幂律发散' },
      { symbol: 'M = \\frac{1}{N}\\sum s_i', meaning: '宏观平均磁化序参量（−1..+1），标志着系统是否发生自发对称破缺' }
    ],
    breakthroughLever: '把物理系统的“自发弛豫至最低自由能态”直接变成一台专用物理计算引擎：模拟退火算法借调控虚拟温度 $T(t)$ 翻越局部极小值势垒，而超导量子退火机（D-Wave）与相干光伊辛机（CIM）则利用横向量子隧穿场直接穿透窄高能量壁垒，让自然界自己帮你解组合优化！',
    researchTransferKey: '将离散约束优化问题的目标函数与惩罚项改写为二次无约束伊辛能量（QUBO）形式，即可把统计物理的相变、蒙特卡洛采样与物理退火硬件整套兵器库无缝嫁接到算法科研中。',
    transferExamples: [
      '热辅助磁记录（HAMR）数据中心硬盘：用近场等离子体激光把纳米铁铂晶粒瞬时加热越过居里点写入，实现每平方英寸太比特级存储密度',
      '霍普菲尔德神经网络与玻尔兹曼机（2024 诺贝尔物理学奖）：将联想记忆编码为伊辛自旋玻璃的能量极小谷，开创现代统计物理派 AI',
      '芯片 EDA 布局布线与交通信号全局调度：转化为 QUBO 伊辛模型交由专用伊辛加速芯片并行退火求近似最优解'
    ],
    topicIds: ['thm-phase', 'thm-noneq'],
    milestoneIds: ['his-boltzmann', 'his-bcs'],
    demoType: 'ising_phase',
    researchPrompt: '请推导为何标准的最大割（Max-Cut）图论问题与旅行商问题（TSP）都能等价改写为伊辛哈密顿量 $H = -\\sum J_{ij}s_i s_j - \\sum h_i s_i$，并分析自旋玻璃态中「阻挫（Frustration）」如何制造出指数级数量的局域亚稳态陷阱。'
  },
  {
    id: 'case-kinetic-vacuum',
    domainId: 'energy-thermo',
    title: '超高真空分子束外延（MBE）与航天稀薄气体动力学',
    subtitle: '以麦克斯韦速率分布与平均自由程掌控纳米原子逐层镀膜与同位素分离',
    impactMetric: '超高真空达 10⁻¹⁰ Torr（平均自由程超 50 公里）· 实现单原子层精度量子阱外延生长',
    mathCore: '麦克斯韦速率分布 · 分子平均自由程 · 克努森稀薄流',
    formulaLatex: 'f(v) = 4\\pi\\!\\left(\\frac{m}{2\\pi k_B T}\\right)^{3/2} v^2 e^{-\\frac{mv^2}{2k_B T}}, \\qquad \\lambda_{\\text{mfp}} = \\frac{k_B T}{\\sqrt{2}\\,\\pi d^2 P}',
    painPoint: '制造半导体激光器量子阱、EUV 极紫外反射镜或超导量子芯片约瑟夫森结时，哪怕空气中残留极微量氧氮杂原子在途中撞偏金属蒸气分子或抢先吸附到衬底上，整个器件的纳米界面就会彻底报废；同时传统连续流体方程在太空极低气压下完全失效。',
    mathAbstraction: '放弃连续介质假设，回到气体分子动理论的微观碰撞图像：每个热蒸发的原子按麦克斯韦-玻尔兹曼速率分布从源炉飞出，其两次碰撞之间自由飞行的平均距离即平均自由程 $\\lambda_{\\text{mfp}} \\propto T/P$。当克努森数 $\\mathrm{Kn} = \\lambda_{\\text{mfp}}/L \\gg 1$（分子流区）时，腔体内分子彼此互不干扰，沿严格几何直线从源头直抵晶圆！',
    variables: [
      { symbol: 'v_p = \\sqrt{2k_B T/m}', meaning: '气体最概然速率（m/s），取决于温度与分子质量比，用于控制束流能量' },
      { symbol: '\\lambda_{\\text{mfp}}', meaning: '分子平均自由程（m），常压下仅 ~68 nm，超高真空下飙升至数十公里' },
      { symbol: '\\Phi_{\\text{imp}} = \\frac{P}{\\sqrt{2\\pi m k_B T}}', meaning: '赫兹-克努森分子表面碰撞通量（m⁻²·s⁻¹），决定单原子层污染覆盖时间' },
      { symbol: '\\mathrm{Kn} = \\lambda_{\\text{mfp}} / L', meaning: '克努森无量纲数，Kn > 1 标志流体力学失效、必须启用弹道分子动力学' }
    ],
    breakthroughLever: '根据碰撞通量公式，在 $10^{-6}\\,\\text{Torr}$ 普通高真空下只需短短 1 秒衬底就会糊满一层空气杂质；把真空抽到 $10^{-10}\\,\\text{Torr}$ 超高真空（UHV），杂质单层覆盖时间拉长到数小时，配合机械挡板开关分子束，工程师得以像“用原子作喷漆”一样逐层堆叠出精度达单原子厚度的二维超晶格与拓扑材料！',
    researchTransferKey: '用「特征输运自由程与器件特征尺度之比（克努森数 $\\mathrm{Kn}$）」区分宏观扩散区与微观弹道区：一旦进入弹道区，统计平均的混乱碰撞退场，粒子开始展现高度定向、可逐个编程的确定性输运。',
    transferExamples: [
      'EUV 光刻机超高真空腔体：13.5 nm 极紫外光会被任何空气分子瞬间吸收，必须在精密低气压纯氢环境与分子泵控制下完成光路传输',
      '核燃料气体离心与扩散同位素分离：利用 ${}^{235}\\text{UF}_6$ 与 ${}^{238}\\text{UF}_6$ 仅 0.43% 的麦克斯韦平均热速率差逐级富集裂变燃料',
      '航天器再入大气层直接模拟蒙特卡洛（DSMC）：在 80–120 km 过渡流区用统计分子碰撞仿真替代失灵的 N-S 方程，设计隔热大底'
    ],
    topicIds: ['thm-boltzmann', 'thm-noneq'],
    milestoneIds: ['his-boltzmann'],
    demoType: 'maxwell_gas',
    researchPrompt: '请结合赫兹-克努森碰撞通量公式，估算大气压、$10^{-6}\\,\\text{Torr}$ 与 $10^{-10}\\,\\text{Torr}$ 下氮气分子在硅片表面形成一个完整单原子污染层分别需要多少秒，并说明纳米尺度芯片晶体管沟道中的“弹道电子输运”与真空分子流有何共同物理本质。'
  },
  {
    id: 'case-bec-superfluid',
    domainId: 'energy-thermo',
    title: '激光冷却、玻色-爱因斯坦凝聚与冷原子惯性干涉仪',
    subtitle: '把原子冷却至比深空低十亿倍的纳开尔文，让百万原子合体成一束相干物质波',
    impactMetric: '最低温度达几十皮开尔文（10⁻¹¹ K）· 冷原子重力仪测出地下微伽级质量异常',
    mathCore: '多普勒激光冷却 · 量子简并相空间密度 · 格罗斯-皮塔耶夫斯基宏观波函数',
    formulaLatex: '\\frac{N_0}{N} = 1 - \\left(\\frac{T}{T_c}\\right)^{3/2}, \\qquad \\Delta\\phi_{\\text{grav}} = k_{\\text{eff}}\\, g\\, T_{\\text{int}}^2',
    painPoint: '经典陀螺仪与加速度计受机械轴承漂移制约，潜艇或深空探测器在失去 GPS 信号数日后导航误差便迅速累积至公里级；而想用原子物质波干涉实现零漂移绝对量子惯性测量，室温下原子几百米每秒的热运动会瞬间抹平一切干涉条纹！',
    mathAbstraction: '先用六束略微红失谐的对射激光构建「光学黏团」，借多普勒效应让迎面飞来的原子优先吸收光子并受反冲减速，将原子云瞬冷至微开尔文；再装入磁阱/光偶极阱实施射频蒸发冷却，不断削去最高能量的“热原子”，使剩余玻色原子云的相空间密度 $n\\lambda_{\\text{dB}}^3$ 越过临界值 $2.612$，百万颗原子瞬间相干凝聚为同一个零动量宏观量子波函数（BEC）——自由下落时以拉曼激光脉冲分束合束，重力加速度 $g$ 直接刻进物质波干涉相位 $\\Delta\\phi = k_{\\text{eff}} g T^2$！',
    variables: [
      { symbol: 'T / T_c', meaning: '约化温度（无量纲），低于 1 时基态凝聚分数 N₀/N 迅速攀升并浮现尖锐动量峰' },
      { symbol: '\\lambda_{\\text{dB}} = h/\\sqrt{2\\pi m k_B T}', meaning: '原子热德布罗意波长（μm），降温至 nK 时膨胀至微米级彼此重叠相干' },
      { symbol: 'k_{\\text{eff}}', meaning: '拉曼激光双光子有效动量传递波矢（m⁻¹），充当原子干涉仪的绝对光栅刻度' },
      { symbol: 'T_{\\text{int}}', meaning: '冷原子自由落体脉冲询问时间（s），干涉相位灵敏度随 T² 平方放大' }
    ],
    breakthroughLever: '把 1924 年爱因斯坦预言的第五物态转化为最纯净的量子传感与量子模拟平台：冷原子干涉仪不依赖任何机械弹簧老化标定，其刻度直接锚定原子能级与激光波长两大自然常数，已在潜艇无 GPS 自主导航、火山地下岩浆监测、空间站微重力等效原理 $10^{-15}$ 级检验中展现惊人威力；将 BEC 装入激光驻波「光晶格」更能直接模拟难以用超算求解的高温超导 Hubbard 强关联模型！',
    researchTransferKey: '压制微观热涨落（将热波长 $\\lambda_{\\text{dB}}$ 拉长至超过粒子间距）可使原本杂乱的经典系综坍缩为单一宏观相干态，不仅实现零耗散输运，更把微弱惯性/引力信号放大为可直读的宏观量子干涉相位。',
    transferExamples: [
      '国际空间站冷原子实验室（CAL）与天宫超冷原子柜：在微重力自由落体环境下将干涉询问时间 $T$ 延展至数秒，冲击皮开尔文极限',
      '超流液氦（${}^{4}\\text{He}$ / ${}^{3}\\text{He}$）旋转量子涡旋陀螺与超导对撞机 1.9 K 零粘滞巨型低温冷却回路',
      '中性原子光镊阵列量子计算机：利用激光冷却制备百至千比特无缺陷单原子阵列，借里德堡阻塞门执行可编程容错量子模拟'
    ],
    topicIds: ['thm-qstat', 'thm-boltzmann', 'qm-wave'],
    milestoneIds: ['his-einstein-bose', 'his-planck'],
    demoType: 'quantum_stats_bec',
    researchPrompt: '请推导多普勒激光冷却温度极限 $k_B T_D = \\hbar\\Gamma / 2$ 的物理来源（散射光压阻尼与自发辐射随机反冲加热平衡），并解释西西弗斯偏振梯度冷却（Sisyphus Cooling）如何突破多普勒极限进入亚微开尔文温区。'
  },

  // ==================== 4. AEROSPACE, FLUIDS & COSMOS (4) ====================
  {
    id: 'case-lagrange-orbit',
    domainId: 'aero-cosmos',
    title: '韦布望远镜日地 L2 晕轨道与引力弹弓混沌导航',
    subtitle: '驾驭三体旋转有效势的鞍点流形，用极微燃料撬动深空星际高速公路',
    impactMetric: '节省 50%+ 深空探测推进剂 · 韦布望远镜在 150 万公里外稳定凝视宇宙黎明',
    mathCore: '限制性三体问题 · 雅可比积分 · 稳定/不稳定不变流形',
    formulaLatex: 'U_{\\text{eff}}(x,y) = -\\frac{GM_1}{r_1} - \\frac{GM_2}{r_2} - \\frac{1}{2}\\omega^2(x^2+y^2), \\qquad C_J = -2U_{\\text{eff}} - v^2',
    painPoint: '詹姆斯·韦布红外太空望远镜必须远离地球热辐射与太阳强光，同时又要与地球保持同步通讯；可若是靠化学火箭硬推到深空或长期对抗太阳与地球的双重引力拉扯，燃料会在几个月内彻底耗尽。',
    mathAbstraction: '切入随日地公转角速度 $\\omega$ 同步旋转的非惯性坐标系，太阳引力、地球引力与离心力合并为一张静止的二维地形图——罗氏有效势 $U_{\\text{eff}}(x,y)$。地形图上浮现出 5 个合力为零的拉格朗日平衡点：其中共线 $L_1, L_2, L_3$ 是动力学鞍点，围绕 $L_2$ 点存在着与地月保持恒定几何关系的周期三维「晕轨道」（Halo Orbit），而且从鞍点延伸出的双曲不变流形像天然的引力河道一样连通太阳系各天体！',
    variables: [
      { symbol: 'U_{\\text{eff}}', meaning: '旋转参考系下的三体罗氏有效势（J/kg），其等势面决定航天器禁行区' },
      { symbol: 'C_J', meaning: '雅可比能量守恒常数（m²/s²），限制性三体问题唯一的精确首次积分' },
      { symbol: '\\lambda_{\\text{Lyap}}', meaning: '轨道最大李雅普诺夫指数（s⁻¹），衡量微小轨道偏差指数发散的混沌速率' },
      { symbol: '\\Delta v', meaning: '轨道机动速度增量（m/s），依齐奥尔科夫斯基火箭方程指数决定所需燃料质量' }
    ],
    breakthroughLever: '把三体系统的“混沌初值敏感性”从灾难反转为神兵利器：正因为 $L_2$ 鞍点极其敏感，航天器只需施加微乎其微的厘米/秒级微小推力脉冲，就能搭上「星际传输网络（Interplanetary Superhighway）」的不变流形顺流滑行；同时韦布望远镜始终背靠日地一线，用一块网球场大的遮阳板一举同时挡住太阳、地球与月球三大热源，以 10 年以上超长燃料余量凝望百亿光年外星系。',
    researchTransferKey: '面对非线性混沌系统，不要蛮力对抗敏感性——精准刻画相空间中的鞍点与稳定/不稳定不变流形（Manifolds），用极小能量在流形分叉口施加微扰即可实现「四两拨千斤」的全局状态跃迁。',
    transferExamples: [
      '嫦娥四号“鹊桥”中继星：泊入地月 $L_2$ 晕轨道，打破月球背面永久盲区，首次搭建人类月背实时通信桥梁',
      '旅行者号双星行星引力弹弓（Gravity Assist）：借木星、土星公转动量无消耗加速，一次性造访四大巨行星并飞出日球层',
      '化学反应过渡态理论（Transition State Theory）：分子穿越势能面鞍点的相空间不变流形与航天三体 $L_1/L_2$ 通道具有完全相同的哈密顿辛几何结构'
    ],
    topicIds: ['mec-chaos', 'mec-lagrange', 'mec-newton'],
    milestoneIds: ['his-newton', 'his-lagrange', 'his-noether'],
    demoType: 'orbital_threebody',
    researchPrompt: '请结合三体有效势地形与不变流形理论，解释为何 $L_4, L_5$ 三角拉格朗日点在质量比满足 $\\mu < 0.0385$ 时能在科里奥利力帮助下成为线性稳定点（聚集木星特洛伊小行星群），而 $L_1, L_2$ 却必须依靠定期微量姿态修正维持晕轨道。'
  },
  {
    id: 'case-wing-fluid',
    domainId: 'aero-cosmos',
    title: '超临界航空机翼气动升力与边界层减阻',
    subtitle: '以环量升力与雷诺数相似律托起数百吨宽体客机跨越洲际',
    impactMetric: '巡航升阻比突破 20 · 超临界翼型与翼梢小翼单机每年节油逾百万升',
    mathCore: '纳维-斯托克斯方程 · 伯努利环量升力 · 边界层与失速控制',
    formulaLatex: 'P + \\frac{1}{2}\\rho v^2 = P_0, \\qquad L\' = \\rho v_\\infty \\Gamma, \\qquad \\mathrm{Re} = \\frac{\\rho v c}{\\mu}',
    painPoint: '如何让重达 400 吨的金属客机在稀薄高空以 0.85 倍音速平稳滑翔，既产生足够托举机身的升力，又防止高攻角边界层分离导致突然失速，并尽量压低巡航空气阻力与跨音速激波耗油？',
    mathAbstraction: '在高雷诺数（$\\mathrm{Re} \\sim 10^7$）航空绕流中，借助普朗特边界层分离思想将流场拆解为两层：远离机翼的外部势流满足无粘伯努利方程与环量升力定理 $L\' = \\rho v_\\infty \\Gamma$；紧贴翼面的毫米级薄层受粘性主导，机翼尖锐后缘强迫气流平滑汇合（库塔条件），锁住围绕翼型的净环量 $\\Gamma$，令上翼面加速低压、下翼面减速高压，同时把气流整体向下偏折获得牛顿反作用升力。',
    variables: [
      { symbol: '\\alpha', meaning: '机翼迎角/攻角（°），在线性区升力系数 C_L ≈ 2πα，超过临界角触发边界层分离失速' },
      { symbol: '\\Gamma', meaning: '绕翼型速度环量（m²/s），由翼型弯度、攻角与后缘库塔条件共同确立' },
      { symbol: '\\mathrm{Re}', meaning: '弦长雷诺数（无量纲，客机巡航 ~10⁷），主导层流向湍流转捩及风洞缩比相似律' },
      { symbol: 'C_L / C_D', meaning: '升阻比（无量纲），直接决定飞行器航程与燃油经济性的核心气动指标' }
    ],
    breakthroughLever: '通过「超临界翼型」（上表面平坦推迟跨音速激波、后缘下弯补足环量）+「融合式翼梢小翼」（截断高压下翼面向低压上翼面翻卷形成的翼尖涡流，大幅削减诱导阻力），现代客机将升阻比推高至 20 以上；而 F1 赛车则把机翼倒装，利用同样的伯努利低压与地面文丘里效应产生超过车重两倍的空气动力学下压力，以 250 km/h 紧贴路面过弯。',
    researchTransferKey: '面对复杂多尺度偏微分方程（如高 $\\mathrm{Re}$ 纳维-斯托克斯），采用「尺度分区匹配（外部无粘大尺度 + 边界层局部粘性）」并用无量纲相似数（$\\mathrm{Re}, \\mathrm{Ma}$）指导缩比实验，是工程物理建模的不二法门。',
    transferExamples: [
      '大型风力发电机百米级叶片设计：基于叶素-动量理论（BEM）沿展向连续扭转攻角，逼近 59.3% 贝茨（Betz）风能捕获极限',
      '复兴号高铁流线型车头与受电弓气动降噪：抑制车尾卡门涡街脱落与边界层脉动压，将 $350\\,\\text{km/h}$ 运行气动阻力削减 15%+',
      '心血管动脉支架与人工心脏泵血流动力学（CFD）：规避低壁面剪切应力涡流区防止血栓沉积与红细胞机械溶血'
    ],
    topicIds: ['ast-fluid', 'mec-newton'],
    milestoneIds: ['his-newton', 'his-lagrange'],
    demoType: 'fluid_bernoulli',
    researchPrompt: '请基于无量纲相似律（雷诺数 $\\mathrm{Re}$ 与马赫数 $\\mathrm{Ma}$），解释为何在地面风洞用 $1/20$ 缩比飞机模型测试时必须同时加压或低温液氮冷却风洞气体，并探讨高尔夫球表面凹坑为何通过诱发湍流边界层延迟分离反而大幅降低飞行阻力。'
  },
  {
    id: 'case-gps-blackhole',
    domainId: 'aero-cosmos',
    title: 'GPS/北斗相对论钟差校准与黑洞引力透镜成像',
    subtitle: '同一套史瓦西弯曲时空度规，既让手机导航精确到米，也勾勒出黑洞阴影光环',
    impactMetric: '若无广义相对论修正 GPS 每天漂移 11.4 公里 · EHT 拍下 5500 万光年外 M87* 黑洞光环',
    mathCore: '史瓦西时空度规 · 光子测地线有效势 · 引力红移钟差',
    formulaLatex: '\\frac{\\Delta \\tau}{\\Delta t} \\approx 1 - \\frac{GM}{rc^2} - \\frac{v^2}{2c^2}, \\qquad \\Delta\\tau_{\\text{GPS}} = +45.8 - 7.2 = +38.6\\,\\mu\\text{s/天}',
    painPoint: '一方面，卫星导航靠测量无线电光信号飞行时间三角定位，光速 $c \\approx 0.3\\,\\text{m/ns}$，仅仅 $30\\,\\text{ns}$ 的时钟偏差就会带来 $10\\,\\text{m}$ 定位误差；另一方面，黑洞本身不发光，天文学家如何仅凭遥远射电望远镜“看见”黑洞视界边界？',
    mathAbstraction: '在地球弱场与黑洞强场两种悬殊尺度下，时空几何都受控于同一条史瓦西度规 $ds^2 = -(1-r_s/r)c^2dt^2 + (1-r_s/r)^{-1}dr^2 + r^2d\\Omega^2$！在 GPS 卫星 $20200\\,\\text{km}$ 轨道上，较弱引力势使星载原子钟每天比地面快 $+45.8\\,\\mu\\text{s}$，而 $3.9\\,\\text{km/s}$ 轨道速度使狭义时间膨胀慢 $-7.2\\,\\mu\\text{s}$，净快 $+38.6\\,\\mu\\text{s/天}$。而在超大质量黑洞 M87* 旁，光子沿有效势 $V_{\\text{eff}}(r) = \\frac{L^2}{r^2}(1-r_s/r)$ 掠过 $r=1.5r_s$ 不稳定光子球时发生剧烈弯曲甚至绕行多圈，铸就了直径 $\\sqrt{27}\\,r_s$ 的黑洞阴影与耀眼爱因斯坦环！',
    variables: [
      { symbol: 'r_s = 2GM/c^2', meaning: '史瓦西视界半径（m），地球仅 ~8.87 mm，M87* 黑洞则达 190 亿公里' },
      { symbol: 'b_c = \\frac{3\\sqrt{3}}{2}r_s', meaning: '光子被黑洞捕获的临界碰撞参数（m），决定望远镜看到的黑洞阴影角直径' },
      { symbol: '\\Delta \\tau_{\\text{rel}}', meaning: '卫星相对地面每日相对论综合钟差（+38.6 μs/天），出厂即预调原子钟频偏' },
      { symbol: '\\Delta\\phi = 4GM/(c^2 b)', meaning: '弱场引力透镜光线偏折角（rad），用于星系团暗物质质量反演称重' }
    ],
    breakthroughLever: '把原本高高在上的广义相对论变成工程日常刻度：每一颗 GPS/北斗卫星原子钟在发射升空前就被人为调慢 $4.465\\times 10^{-10}$ 的出厂频偏（将 $10.23\\,\\text{MHz}$ 预设为 $10.22999999543\\,\\text{MHz}$），入轨后经弯曲时空蓝移恰好精准回归标准频率！而在宇宙深处，强引力透镜就像大自然免费的巨型望远镜，把数百亿光年外极暗弱的第一代星系放大数十倍送入韦布望远镜视野。',
    researchTransferKey: '同一套第一性原理几何方程（如史瓦西度规）在弱微扰展开下可做极端精密的工程误差补偿，在强非线性极限下则预言颠覆性的奇异现象——打通微扰与强场双极限是理论落地的核心本领。',
    transferExamples: [
      '宇宙学弱引力透镜巡天（欧几里得/CSST 望远镜）：统计百万背景星系图像的微小剪切畸变，直接绘制不可见暗物质的三维宇宙网',
      '光学时钟大地水准面测绘（相对论大地测量学）：利用 $10^{-18}$ 精度光晶格钟测出仅 $1\\,\\text{cm}$ 高度差引起的引力红移，实时监测火山岩浆隆起与海平面变化',
      '脉冲星计时阵列与星际自主导航（XPNAV）：在太阳系外失去 GPS 时，靠毫秒脉冲星到达时间在弯曲时空中的夏皮罗延迟实现深空自主定位'
    ],
    topicIds: ['rel-gr', 'rel-special', 'ast-stellar'],
    milestoneIds: ['his-einstein-gr', 'his-einstein-sr', 'his-galileo'],
    demoType: 'blackhole_lens',
    researchPrompt: '请定量验证 GPS 卫星（轨道半径 $26560\\,\\text{km}$）与近地空间站 ISS（高度 $400\\,\\text{km}$）的狭义速度时间膨胀与广义引力蓝移谁占主导，解释为何 ISS 宇航员时间反而比地面慢，并求出两者恰好抵消的临界圆轨道半径（$r = 1.5 R_\\oplus$）。'
  },
  {
    id: 'case-gw-cosmo',
    domainId: 'aero-cosmos',
    title: '双黑洞并合啁啾解码与多信使引力波宇宙学',
    subtitle: '从淹没于噪音的 0.2 秒时空啁啾波形中，称量十亿光年外黑洞质量与宇宙膨胀率',
    impactMetric: 'GW150914 瞬间将 3 倍太阳质量化为纯引力波 · 峰值辐射功率超过全可观测宇宙星光总和 50 倍',
    mathCore: '线性化引力波 · 四极辐射啁啾 · 匹配滤波与标准汽笛',
    formulaLatex: 'f(t) = \\frac{1}{8\\pi}\\!\\left(\\frac{5}{t_c - t}\\right)^{3/8}\\!\\left(\\frac{c^3}{G\\mathcal{M}_c}\\right)^{5/8}, \\qquad h \\propto \\frac{(G\\mathcal{M}_c)^{5/3} f^{2/3}}{c^4\\,d_L}',
    painPoint: '即使两个 30 倍太阳质量的黑洞在 13 亿光年外剧烈相撞，传到地球的应变信号持续不足 0.5 秒、振幅仅为 $10^{-21}$，完全被强百倍的探测器背景噪声淹没；此外传统宇宙距离测量严重依赖层层嵌套校准的“宇宙距离阶梯”，累积误差引爆了当代“哈勃张力”危机。',
    mathAbstraction: '将双黑洞绕转的最后数圈划分为旋进（后牛顿解析近似）、并合（超级计算机数值相对论）与铃宕（克尔黑洞准正则模阻尼振荡）三阶段，预先生成数十万条理论引力波波形模板库。数据流通过频域噪声加权匹配滤波（Matched Filtering），把微弱但相位高度相干的啁啾信号从白噪声中精准捞出！',
    variables: [
      { symbol: '\\mathcal{M}_c', meaning: '双星啁啾质量（M_☉），直接由扫频速率 df/dt 独立锁定，误差仅数个百分点' },
      { symbol: 'h(t)', meaning: '无量纲时空潮汐应变（~10⁻²¹），振幅编码倾角与光度距离 d_L 的反比关系' },
      { symbol: 'd_L', meaning: '引力波源光度距离（Mpc），无需任何中间星等阶梯校准即可由波形绝对标定' },
      { symbol: 'H_0 = cz/d_L', meaning: '哈勃常数（km/s/Mpc），由双中子星引力波距离与光学宿主星系红移联手直测' }
    ],
    breakthroughLever: '引力波天然是宇宙自带绝对校准刻度的「标准汽笛（Standard Siren）」：波形频率演化 $\\dot{f}$ 锁定内在辐射强度 $\\mathcal{M}_c$，观测振幅 $h$ 直接反推绝对距离 $d_L$！2017 年双中子星并合 GW170817 同时触发全球引力波、伽马暴、X 射线、光学与射电 70 座天文台联手观测，不仅一步独立测定哈勃常数，更现场抓拍了宇宙中黄金、铂金等重元素由快中子俘获（r-process）千新星批量锻造的壮丽实景！',
    researchTransferKey: '当极弱信号深埋于强噪声中，只要掌握底层的精确物理演化方程生成参数化理论模板库，配合频域信噪比加权「匹配滤波 + 贝叶斯参数反演」，即可从看似无序的噪声中榨出高精度物理真相。',
    transferExamples: [
      '雷达脉冲压缩与 5G 扩频同步（Chirp / LoRa 物联网）：利用线性调频啁啾信号的尖锐自相关峰，在比热噪声低 20 dB 的极弱信号下实现十公里低功耗通信',
      '神经科学与脑电（EEG）事件相关电位提取：借先验动力学模板匹配与贝叶斯滤波，从高噪头皮脑电中解码运动意图驱动脑机接口',
      '地下油气地震勘探与全波形反演（FWI）：用弹性波偏微分方程正演模板匹配地表地震波记录，三维透视数公里深处地层结构'
    ],
    topicIds: ['rel-gw', 'ast-cosmo', 'prt-sym'],
    milestoneIds: ['his-bell-ligo', 'his-einstein-gr'],
    demoType: 'gw_chirp',
    researchPrompt: '请推导为何仅凭引力波单台探测器难以精确定位天球方向，而 LIGO 双站 + Virgo/KAGRA 全球探测网如何结合三角到达时间延迟与天线方向响应函数，在数分钟内将双中子星定位误差缩小到几十平方度，引导光学望远镜第一时间捕获千新星余晖。'
  },
  {
    id: 'case-eht-kerr',
    domainId: 'aero-cosmos',
    title: '事件视界望远镜（EHT）黑洞成像与克尔视界自旋测绘',
    subtitle: '以地球直径为虚拟口径直视 5500 万光年外克尔黑洞能层拖拽与偏振磁场漩涡',
    impactMetric: '角分辨率达 20 微角秒（相当于在地球看清月球上一枚橙子）· 首次实拍 M87* 与银心 Sgr A* 视界光环',
    mathCore: '克尔旋转时空度规 · 相对论多普勒聚束 · 甚长基线射电干涉（VLBI）',
    formulaLatex: '\\theta_{\\text{EHT}} \\approx \\frac{\\lambda}{D_\\oplus} \\approx 20\\,\\mu\\text{as}, \\qquad r_+ = \\frac{GM}{c^2}\\left(1 + \\sqrt{1 - a_*^2}\\right)',
    painPoint: '距离地球 5500 万光年的 M87* 黑洞尽管质量高达 65 亿倍太阳质量，在地球天球上的视直径却仅约 42 微角秒——由衍射极限 $\\theta \\approx \\lambda/D$，在毫米波段想要拍清它的阴影轮廓，需要一台口径跟整个地球一样大的望远镜，且必须穿透厚重星际尘埃与大气水汽湍流！',
    mathAbstraction: '天文学家把分布在南极、夏威夷、智利阿塔卡马、西班牙与墨西哥的高海拔射电望远镜用氢原子钟精确同步至皮秒级，组成口径横跨全球的甚长基线干涉阵（VLBI），以 $1.3\\,\\text{mm}$ 毫米波穿透尘埃采集复空间可见度，再由稀疏正则化贝叶斯算法反演图像！画面中那圈鲜明的「南亮北暗」月牙形不对称亮环，正是克尔旋转黑洞参考系拖拽叠加吸积盘近光速等离子体相对论多普勒聚束（朝向地球旋转一侧光子能量与通量剧烈增强）的铁证，而偏振螺旋线更直接揭示了从能层抽取能量的强磁场结构。',
    variables: [
      { symbol: 'a_* = \\frac{Jc}{GM^2}', meaning: '黑洞无量纲克尔自旋参数（0..1），决定能层厚度、阴影偏移与相对论喷流功率' },
      { symbol: 'D_\\oplus', meaning: '全球 VLBI 望远镜最长基线间距（~10000 km），决定 20 微角秒级超高角分辨率' },
      { symbol: 'd_{\\text{sh}} \\approx \\sqrt{27}\\,r_s', meaning: '黑洞临界阴影物理直径（m），对自旋不敏感却精确锚定强场广义相对论预言' },
      { symbol: 'S_{\\text{BH}} = \\frac{k_B c^3 A}{4G\\hbar}', meaning: '贝肯斯坦-霍金视界面积熵（J/K），M87* 单个黑洞即承载超 10⁹⁷ 比特全息信息容量' }
    ],
    breakthroughLever: '通过「原子钟相位同步 + 地球自转孔径综合 + 强场广义相对论磁流体（GRMHD）百万级图像模板库比对」，EHT 不仅以实拍影像验证了广义相对论在极端强引力场下依然分毫不差，还将黑洞阴影与同步偏振测量转化为探测克尔自旋 $a_*$、检验无毛定理与探索霍金热力学边界的宇宙级实验室！',
    researchTransferKey: '当单体仪器物理尺寸逼近工程极限时，用「分布式稀疏节点 + 原子钟绝对时间同步 + 物理模型驱动的逆问题稀疏重建」，即可合成跨越数千公里的虚拟超级观测孔径。',
    transferExamples: [
      '下一代空间 VLBI（ngEHT / 轨道射电阵）：将一颗射电卫星送入地月轨道把基线扩展十倍，直接分辨黑洞光子环嵌套的 $n=1,2$ 精细亚环验证克尔度规',
      '射电天文综合孔径阵（ALMA / SKA 平方公里阵）：用上千面天线实时相关计算，拍摄系外原行星盘缝隙与宇宙黎明 21 cm 中性氢再电离图像',
      '合成孔径雷达（InSAR）对地遥感卫星：利用卫星沿轨道飞行合成千米级虚拟雷达天线，实现毫米级地震形变与大坝沉降全域监测'
    ],
    topicIds: ['rel-bh-thermo', 'rel-gr', 'ast-cosmo'],
    milestoneIds: ['his-einstein-gr', 'his-qcd-hawking'],
    demoType: 'kerr_hawking',
    researchPrompt: '请结合克尔黑洞的顺行（Prograde）与逆行（Retrograde）最内稳定圆轨道（ISCO：$r_{\\text{ISCO}}$ 从史瓦西 $6GM/c^2$ 随极端自旋 $a_*\\to 1$ 收缩至 $1GM/c^2$），分析为何高速旋转黑洞的吸积辐射转化效率高达 $42\\%$（远超核聚变的 $0.7\\%$），并说明 EHT 观测中如何通过高阶光子环（$n=1$）不依赖吸积盘天体物理细节而独立测量黑洞自旋。'
  }
];
