import type { ResearchDomain } from '../../types/research';

const ARCHIVE_REPO_URL = 'https://github.com/charlie1552818/satellite-ftc-rl-archive';

export const satelliteFtcDomain: ResearchDomain = {
  id: 'satellite-ftc',
  code: 'CTL-02',
  name: '卫星容错轨道控制与饱和感知强化学习',
  shortName: '卫星容错控制',
  subtitle: '有界推力球坐标 GEO 卫星双层饱和感知纯评判 IRL 容错跟踪与帕累托权衡',
  activePeriod: '2026-11 至今',
  archiveRepoName: 'charlie1552818/satellite-ftc-rl-archive',
  archiveRepoUrl: ARCHIVE_REPO_URL,
  archiveVisibility: 'Private',
  archiveStats: {
    fileCount: 308,
    sizeLabel: '152.42 MB',
    scriptSummary: '17 MATLAB / 3 R / 1 Simulink / 3 PS1',
    referenceCount: 51,
  },
  overviewLead:
    '面向赖冠宇教授团队 Aerospace Science and Technology (2025) 锚点论文的三通道非线性球坐标 GEO 卫星轨道跟踪模型，在 10 N 硬推力限幅、部分/完全推力失效（PLOE/TLOE）与卡死偏置并发约束下，构建双层饱和感知分通道模块化纯评判积分强化学习容错控制（SA-IRL-FTC）框架，形成 1 篇 IEEE 双栏投稿稿件、中英文双语完整研究报告及独立引文佐证补充材料。',
  apparatus: [
    {
      label: '基准卫星质量与轨道角速度',
      value: 'm = 5400 kg, ω = 7.292115×10⁻⁵ rad/s',
      note: 'GEO 基准半径 r_d = 4.216417×10⁷ m（无线性化精确球坐标建模）',
    },
    {
      label: '冗余推力器与硬限幅约束',
      value: 'p = 2 推力器/轴, U = 10 N, I₀ = 285 s',
      note: '物理限幅器 sat_U(v) 外置；最坏故障权限下制动裕度严格满足 5.27%',
    },
    {
      label: '精度管道与闭式导引参数',
      value: 'δ₁ = 1.0 m, δ₂ = 0.01 m/s',
      note: '制动系数 κ = 0.68，巡航上限 V₁ = 0.028 m/s，方向制动盾 c₂ = 3.0×10⁵ s/m²',
    },
    {
      label: '纯评判 IRL 与有限激励配置',
      value: '2 基函数 (cond = 399.2), 偏移椭圆投影',
      note: '双区段二次+柯西对数代价 (q₂ₐ=10⁻³, q₂ᵦ=2×10⁻³)，迹封顶单调 FE (hα₂‖M‖≤0.60)',
    },
    {
      label: '仿真工况与基线矩阵',
      value: 'S1–S4 四工况 × 9 控制器 + 30 次蒙特卡洛',
      note: '含 S4 千米级强耦合交会 (3600 s, 耦合达 9.71×10⁻⁵ m/s²) 与 PWPF 脉冲调制验证',
    },
    {
      label: '仿真平台与数值交叉核验',
      value: 'Simulink (45 维状态, ode4, h = 0.05 s)',
      note: '与独立 RK4 积分器位置偏差 2.13×10⁻¹⁴ m；全部指标严格按实际输出 u 与 includenan 统计',
    },
  ],
  synthesisDocIds: ['sat-report-cn', 'sat-report-en'],
  tracks: [
    {
      id: 'paper1',
      code: 'P1',
      titleCn: '面向卫星容错轨道跟踪的双层饱和感知纯评判强化学习控制',
      titleEn:
        'Saturation-Aware Reinforcement Learning for Fault-Tolerant Satellite Orbital Tracking',
      targetJournal: 'IEEE Transactions / Aerospace Control (IEEEtran)',
      stage: 'manuscript_draft',
      stageLabel: '二轮审稿级核验完成 / 待实名终检',
      regimeTag: '10 N 硬限幅 + 并发故障容错',
      governingParam: '有效推力下界 a̲ = (ρ̲U − ū)/(mℓ̄) − D̄₁',
      coreFormulaLatex:
        'v_{\\eta i} = U\\tanh\\!\\left(\\frac{1}{U}\\bigl[\\xi_{\\mathrm{opt},\\eta}(z_\\eta) - c_2\\bar{w}_\\eta^3 - \\hat{d}_\\eta\\bigr]\\right), \\quad \\alpha_\\eta^*(y_\\eta) = -\\bar{V}_\\eta\\tanh(\\psi y_\\eta)',
      coreFormulaCaption:
        '内层单 tanh 平滑饱和零裁切容错律（含最优评判项、方向制动盾与无泄漏投影偏置补偿）及外层闭式制动受限 HJB 导引',
      summary:
        '针对无约束固定时间卫星容错控制遭遇 10 N 物理推力限幅时的不可行制动曲线、自适应积分饱和与高推进剂消耗问题，直接对非线性球坐标动力学进行无线性化匹配互联分解并给出有界推力基础时间/燃料下界；结合外层闭式制动受限 HJB 导引与内层良态二基函数双区段纯评判 IRL、偏移中心凸椭圆投影、迹封顶单调有限激励记忆与无泄漏投影故障观测器，消除硬件裁切并实现零超调。同时通过等调节时间帕累托扫描与固定低增益消融如实揭示评判网络的在线角色与时间-能耗-稳态精度权衡。',
      metrics: [
        { label: 'IEEE 投稿规模', value: '19 页双栏 + 14 页引文佐证' },
        { label: '出版级矢量图', value: '8 幅 IEEE 矢量图 + 7 缩略图' },
        { label: 'S1–S4 / 30-MC 零超调', value: '0.00 m 超调, 0.0% 硬件裁切' },
        { label: 'S1 等 T₁ 帕累托 vs SA', value: 'ΔV −26.2%, J_u −35.6% (T₁=414.8 s)' },
        { label: 'vs 离线低增益 (0.065)', value: 'MC 30/30 低增益 J_u 优 11.8% (p=1.86×10⁻⁹)' },
      ],
      primaryDocIds: ['sat-manuscript-ieee', 'sat-evidence-supplement', 'sat-report-cn'],
      synthesisJumpPage: 9,
      submissionDirPath: 'RL_Satellite_ThrustLimit_FTC/04_latex_manuscript',
      figureCount: 8,
      recentUpdate:
        '已完成二轮审稿深度核查与四份 PDF 全量同步（修复 includenan 统计、重整二基函数 cond=399 与偏移椭圆、补齐 S4 千米级高耦合交会与 30-MC 四控制器配对实验、如实对齐固定低增益消融与观测器实测误差表述）',
    },
  ],
  documents: [
    {
      id: 'sat-report-cn',
      domainId: 'satellite-ftc',
      trackId: 'synthesis',
      title: '面向卫星容错轨道跟踪的饱和感知强化学习控制（中文完整技术报告）',
      subtitle:
        '彩色三层级排版与六色语义体系，完整覆盖非线性球坐标建模、双层控制器设计、定理 1–3 证明及 S1–S4 与 30-MC 全部定量分析',
      shortLabel: '中文完整报告',
      category: 'report-cn',
      language: 'CN',
      pdfUrl: './docs-enc/satellite-ftc/sat-report-cn.pdf.enc',
      archivePath:
        'RL_Satellite_ThrustLimit_FTC/report/面向卫星容错轨道跟踪的饱和感知强化学习控制.pdf',
      pages: 33,
      sizeMb: 1.52,
      updatedLabel: '二轮核验同步定稿',
      abstract:
        '项目中文总括与技术主报告，按问题建模与物理下界、双层 SA-IRL-FTC 设计、稳定性与最优性分析、S1–S3 综合基准与固定低增益消融、S1 等调节时间帕累托前沿、S4 千米级强耦合 GEO 交会及 30 次四控制器配对蒙特卡洛与 PWPF 脉冲调制验证依次展开，所有公式、表格与数值均与脚本 1:1 严格对齐。',
      toc: [
        { level: 1, title: '一、 引言', page: 1 },
        { level: 1, title: '二、 卫星互联建模与有界推力基础物理约束', page: 4 },
        { level: 2, title: '2.1 非线性球坐标卫星动力学与冗余执行器模型', page: 4 },
        { level: 2, title: '2.2 国际单位弧长偏差变换与匹配互联分解', page: 5 },
        { level: 2, title: '2.3 控制目标与有界推力基础物理极限', page: 8 },
        { level: 1, title: '三、 双层 SA-IRL-FTC 控制器设计', page: 9 },
        { level: 2, title: '3.1 外层设计：闭式制动受限非二次 HJB 最优制导', page: 9 },
        { level: 2, title: '3.2 内层设计：双区段二基函数纯评判 IRL 与偏移中心椭圆投影', page: 11 },
        { level: 2, title: '3.3 单位球归一化 IRL、迹封顶单调有限激励与无泄漏投影故障观测器', page: 13 },
        { level: 1, title: '四、 闭环稳定性、最优性与容错精度分析', page: 15 },
        { level: 1, title: '五、 仿真验证与定量分析', page: 18 },
        { level: 2, title: '5.1 GEO 卫星基准参数、故障工况与对照控制器设置', page: 18 },
        { level: 2, title: '5.2 工况 S1–S3 综合对比、固定低增益消融与在线诊断', page: 20 },
        { level: 2, title: '5.3 工况 S1 等调节时间帕累托燃料–时间权衡分析', page: 23 },
        { level: 2, title: '5.4 工况 S4：真实摄动下的千米级强耦合 GEO 交会验证', page: 26 },
        { level: 2, title: '5.5 30 次四控制器配对蒙特卡洛鲁棒性、数值交叉核验与 PWPF 验证', page: 28 },
        { level: 1, title: '六、 结论', page: 31 },
      ],
    },
    {
      id: 'sat-report-en',
      domainId: 'satellite-ftc',
      trackId: 'synthesis',
      title:
        'Saturation-Aware Reinforcement Learning for Fault-Tolerant Satellite Orbital Tracking (English Technical Report)',
      subtitle:
        '39-page single-column English technical report synchronized with the IEEE manuscript, featuring full proofs, tables, and 8 vector figures',
      shortLabel: '英文完整报告',
      category: 'synthesis',
      language: 'EN',
      pdfUrl: './docs-enc/satellite-ftc/sat-report-en.pdf.enc',
      archivePath:
        'RL_Satellite_ThrustLimit_FTC/report/Saturation-Aware_Reinforcement_Learning_for_Fault-Tolerant_Satellite_Orbital_Tracking.pdf',
      pages: 39,
      sizeMb: 1.21,
      updatedLabel: '二轮核验同步定稿',
      abstract:
        'Full single-column English technical report mirroring the Chinese report and IEEE manuscript. Consolidates the exact nonlinear spherical satellite decomposition, bounded-thrust physical limits, closed-form braking-constrained HJB guidance, dual-regime two-basis critic-only IRL with shifted-center ellipsoid projection, leakage-free projection fault observer, self-consistent Theorems 1–3 proofs, S1–S4 benchmarks, matched-settling Pareto analysis, and 30-trial Monte Carlo plus PWPF validation.',
      toc: [
        { level: 1, title: '1 Introduction', page: 2 },
        {
          level: 1,
          title: '2 Satellite Interconnected Formulation and Fundamental Thrust-Limit Constraints',
          page: 5,
        },
        {
          level: 2,
          title: '2.1 Nonlinear Spherical Satellite Dynamics and Redundant Actuator Model',
          page: 5,
        },
        {
          level: 2,
          title: '2.2 SI Arc-Length Transformation and Matched Interconnected Decomposition',
          page: 7,
        },
        {
          level: 2,
          title: '2.3 Control Objective and Foundational Limits Under Bounded Thrust',
          page: 9,
        },
        { level: 1, title: '3 Two-Layer SA-IRL-FTC Controller Design', page: 11 },
        {
          level: 2,
          title: '3.1 Layer 1: Closed-Form Braking-Constrained Nonquadratic HJB Guidance',
          page: 11,
        },
        {
          level: 2,
          title:
            '3.2 Layer 2: Dual-Regime Two-Basis Critic-Only IRL With Shifted-Center Ellipse Projection',
          page: 13,
        },
        {
          level: 2,
          title:
            '3.3 Unit-Ball Normalized IRL With Trace-Capped Monotonic FE and Leakage-Free Fault Observer',
          page: 16,
        },
        {
          level: 1,
          title: '4 Closed-Loop Stability, Optimality, and Fault-Tolerance Analysis',
          page: 18,
        },
        { level: 1, title: '5 Simulation Validation and Quantitative Analysis', page: 21 },
        {
          level: 2,
          title: '5.1 GEO Satellite Benchmark Setup, Fault Scenarios, and Baselines',
          page: 21,
        },
        {
          level: 2,
          title: '5.2 Scenarios S1–S3 Comparison, Fixed-Gain Ablations, and Diagnostics',
          page: 24,
        },
        { level: 2, title: '5.3 Matched-Settling Pareto Fuel–Time Tradeoff on S1', page: 28 },
        {
          level: 2,
          title:
            '5.4 Scenario S4: High-Coupling 1.2 km GEO Rendezvous Under Realistic Perturbations',
          page: 31,
        },
        {
          level: 2,
          title:
            '5.5 Expanded 30-Trial Monte Carlo Robustness, Numerical Cross-Verification, and PWPF Validation',
          page: 34,
        },
        { level: 1, title: '6 Conclusion', page: 36 },
      ],
    },
    {
      id: 'sat-manuscript-ieee',
      domainId: 'satellite-ftc',
      trackId: 'paper1',
      title: 'IEEEtran 双栏英文投稿稿件（SA-IRL-FTC 匿名版）',
      subtitle:
        'Saturation-Aware Reinforcement Learning for Fault-Tolerant Satellite Orbital Tracking (IEEEtran Journal Format, 36 Verified References)',
      shortLabel: 'IEEE 投稿稿件',
      category: 'manuscript-en',
      language: 'EN',
      pdfUrl: './docs-enc/satellite-ftc/sat-manuscript-ieee.pdf.enc',
      archivePath:
        'RL_Satellite_ThrustLimit_FTC/04_latex_manuscript/Saturation-Aware_Reinforcement_Learning_for_Fault-Tolerant_Satellite_Orbital_Tracking.pdf',
      pages: 19,
      sizeMb: 1.53,
      updatedLabel: 'IEEEtran 双栏成稿',
      abstract:
        'IEEEtran two-column journal manuscript developing the two-layer saturation-aware channel-wise modular critic-only IRL fault-tolerant control architecture for nonlinear spherical GEO satellite tracking under 10 N thrust saturation and concurrent PLOE/TLOE/bias faults. Reports honest matched-settling Pareto tradeoffs, offline-tuned fixed-gain ablations, 1.2 km high-coupling rendezvous (S4), 30-trial paired Monte Carlo tests, Simulink-vs-RK4 verification, PWPF pulse modulation, and 36 locally verified DOI-linked references.',
      toc: [
        { level: 1, title: 'I Introduction', page: 1 },
        {
          level: 1,
          title: 'II Satellite Interconnected Formulation and Fundamental Thrust-Limit Constraints',
          page: 2,
        },
        {
          level: 2,
          title: 'II-A Nonlinear Spherical Satellite Dynamics and Redundant Actuator Model',
          page: 2,
        },
        {
          level: 2,
          title: 'II-B SI Arc-Length Transformation and Matched Interconnected Decomposition',
          page: 3,
        },
        {
          level: 2,
          title: 'II-C Control Objective and Foundational Limits Under Bounded Thrust',
          page: 4,
        },
        { level: 1, title: 'III Two-Layer SA-IRL-FTC Controller Design', page: 5 },
        {
          level: 2,
          title: 'III-A Layer 1: Closed-Form Braking-Constrained Nonquadratic HJB Guidance',
          page: 5,
        },
        {
          level: 2,
          title:
            'III-B Layer 2: Dual-Regime Two-Basis Critic-Only IRL With Shifted-Center Ellipse Projection',
          page: 6,
        },
        {
          level: 2,
          title:
            'III-C Unit-Ball Normalized IRL With Trace-Capped Monotonic FE and Leakage-Free Fault Observer',
          page: 7,
        },
        {
          level: 1,
          title: 'IV Closed-Loop Stability, Optimality, and Fault-Tolerance Analysis',
          page: 7,
        },
        { level: 1, title: 'V Simulation Validation and Quantitative Analysis', page: 9 },
        {
          level: 2,
          title: 'V-A GEO Satellite Benchmark Setup, Fault Scenarios, and Baselines',
          page: 9,
        },
        {
          level: 2,
          title: 'V-B Scenarios S1–S3 Comparison, Fixed-Gain Ablations, and Diagnostics',
          page: 10,
        },
        { level: 2, title: 'V-C Matched-Settling Pareto Fuel–Time Tradeoff on S1', page: 12 },
        {
          level: 2,
          title:
            'V-D Scenario S4: High-Coupling 1.2 km GEO Rendezvous Under Realistic Perturbations',
          page: 14,
        },
        {
          level: 2,
          title:
            'V-E Expanded 30-Trial Monte Carlo Robustness, Numerical Cross-Verification, and PWPF Validation',
          page: 15,
        },
        { level: 1, title: 'VI Conclusion', page: 16 },
        { level: 1, title: 'References', page: 18 },
      ],
    },
    {
      id: 'sat-evidence-supplement',
      domainId: 'satellite-ftc',
      trackId: 'paper1',
      title: '独立引文佐证与数据库查新补充材料（Citation Evidence Supplement）',
      subtitle:
        '完整收录 73 幅不重复原始论文高亮页面截图及 IEEE Xplore / ScienceDirect 检索审计日志（References [1]–[36] 全覆盖）',
      shortLabel: '引文佐证补充材料',
      category: 'supplement-en',
      language: 'EN',
      pdfUrl: './docs-enc/satellite-ftc/sat-evidence-supplement.pdf.enc',
      archivePath: 'RL_Satellite_ThrustLimit_FTC/report/Citation_Evidence_Supplement.pdf',
      pages: 14,
      sizeMb: 5.81,
      updatedLabel: '73 幅原文高亮归档',
      abstract:
        'Standalone citation-provenance and literature-verification supplement decoupled from the main manuscript introduction. Preserves the IEEE Xplore and ScienceDirect novelty search log alongside all 73 unique highlighted excerpts from the 36 locally browser-downloaded reference PDFs supporting bounded-thrust limits, interconnected spacecraft modeling gaps, saturation equilibrium distortion, critic finite-excitation convergence, benchmark parameters, and PWPF modulation.',
      toc: [
        { level: 1, title: 'S1 Database Search Audit Log', page: 1 },
        {
          level: 1,
          title: 'S2 Fixed-Time Spacecraft FTC, Bounded-Thrust Limits, and Fault Models',
          page: 1,
        },
        {
          level: 1,
          title: 'S3 Gap 1: Output-Only Interconnections and Simplified Spacecraft Models',
          page: 4,
        },
        {
          level: 1,
          title: 'S4 Gap 2: Shifted Saturation Equilibrium Traps, PPC Divergence, and Schur Embedding',
          page: 6,
        },
        {
          level: 1,
          title: 'S5 Gap 3 and Gap 4: Critic Weight Decay, True IRL/ER/FE, and L1 Propellant',
          page: 7,
        },
        {
          level: 1,
          title: 'S6 2025–2026 IEEE Xplore and ScienceDirect Frontier Studies',
          page: 9,
        },
        {
          level: 1,
          title: 'S7 Benchmark Equations, Physical Parameters, and PWPF Reference',
          page: 11,
        },
      ],
    },
  ],
  frameworkSummary:
    '本方向的理论与仿真工作按四层纵深展开：先对非线性球坐标 GEO 卫星动力学做无线性化匹配互联分解并确立 10 N 有界推力下的时间与推进剂物理下界（Layer 0）；随后在外层给出制动受限闭式非二次 HJB 导引以从源头约束停距（Layer 1）；再在内层融合双区段二基函数纯评判 IRL、偏移中心椭圆投影、迹封顶单调有限激励、方向制动盾与无泄漏投影故障观测器以消除硬件裁切（Layer 2）；最终通过 S1–S4、等调节时间帕累托、固定低增益消融、30 次蒙特卡洛与 PWPF 调制完成全链路验证，并将 73 幅原文高亮核验独立归档。',
  frameworkNodes: [
    {
      id: 'fw-sat-0',
      step: '01 物理约束与互联分解层',
      trackId: 'paper1',
      title: '无线性化球坐标匹配分解与有界推力下界（Lemma 1 / Theorem 1）',
      regime: 'U = 10 N, m = 5400 kg',
      parameter: 'a̲ = (ρ̲U − ū)/(mℓ̄) − D̄₁',
      mechanism:
        '通过国际单位弧长误差变换将强耦合三通道球坐标动力学分解为匹配互联子系统，证明有限推力下全局固定时间收敛不可能成立并建立最小转移时间 T_ft 与最小燃料前沿 ΔV*(T)。',
      formulaLatex:
        '\\Delta V_{\\eta}^*(T) \\ge \\frac{2\\,|y_\\eta(0)|}{T}, \\quad T_{\\mathrm{ft}} \\ge 2\\sqrt{\\frac{|y_\\eta(0)|}{\\underline{a}_\\eta}}',
      outcome: '确立全方案不可逾越的物理基准线与 S4 千米级强耦合验证基准',
      jumpDocId: 'sat-report-cn',
      jumpPage: 4,
    },
    {
      id: 'fw-sat-1',
      step: '02 外层闭式制动制导层',
      trackId: 'paper1',
      title: '制动受限非二次 HJB 最优导引与死区协同（Theorem 2）',
      regime: 'κ = 0.68, V₁ = 0.028 m/s',
      parameter: 'V̄_η(y_η) = min(V_max, √(2κ a̲ |y|))',
      mechanism:
        '以解析封闭解直接求解制动受限 HJB 方程，将期望速度包络限制在最坏故障权限的物理制动抛物线以内，并引入精度管道死区避免高频追逐扰动。',
      formulaLatex:
        '\\alpha_\\eta^*(y_\\eta) = -\\bar{V}_\\eta(y_\\eta)\\tanh(\\psi y_\\eta), \\quad \\mu > \\kappa\\!\\left(1 + \\frac{\\delta_2}{\\underline{V}}\\right)',
      outcome: '在 ρ̂ = 2 最不利工况下仍保留 5.27% 严格制动裕度，彻底消除大误差刹车超调',
      jumpDocId: 'sat-report-cn',
      jumpPage: 9,
    },
    {
      id: 'fw-sat-2',
      step: '03 内层饱和感知纯评判 IRL 与容错层',
      trackId: 'paper1',
      title: '二基函数纯评判 IRL、偏移椭圆投影与无泄漏投影观测器（Theorem 3）',
      regime: 'cond(G) = 399.2, σ = 0',
      parameter: 'q(t) = ‖E⁻¹(Ŵ − c₀)‖² ≤ 1',
      mechanism:
        '采用良态 2 维光滑偶基函数与双区段二次+柯西对数代价，经偏移中心凸椭圆保障扇区无源性与零点保形，配合迹封顶单调 FE（无需探测噪声）和无泄漏投影观测器驱动单 tanh 零裁切指令。',
      formulaLatex:
        'v_{\\eta i} = U\\tanh\\!\\left(\\frac{1}{U}\\bigl[\\xi_{\\mathrm{opt},\\eta} - c_2\\bar{w}_\\eta^3 - \\hat{d}_\\eta\\bigr]\\right)',
      outcome: 'S1–S4 零超调且 0.0% 硬件裁切；评判网络自动收敛至代价隐含低增益并揭示边界激活规律',
      jumpDocId: 'sat-report-cn',
      jumpPage: 11,
    },
    {
      id: 'fw-sat-3',
      step: '04 全场景基准、消融与引文核验层',
      trackId: 'synthesis',
      title: 'S1–S4 仿真、等 T₁ 帕累托、30-MC、PWPF 与 73 幅引文证据',
      regime: '9 控制器 × 4 工况 + 30 MC',
      parameter: 'e_ss, T₁, ΔV, J_u, q_end',
      mechanism:
        '在统一 Simulink (ode4) 与独立 RK4 (2.13×10⁻¹⁴ m 一致性) 上运行 S1–S4、等调节时间帕累托、离线固定低增益消融、30 次四控制器配对蒙特卡洛与 PWPF 脉冲调制，全部 36 条引文附 73 幅原文高亮截图归档。',
      formulaLatex:
        '\\Delta V = \\frac{1}{m}\\int_0^{T_f}\\sum_{\\eta,i}|u_{\\eta i}(t)|\\,\\mathrm{d}t, \\quad J_u = \\int_0^{T_f}\\sum_{\\eta,i}u_{\\eta i}^2(t)\\,\\mathrm{d}t',
      outcome: 'S1 等 T₁ 相对 SA 降 ΔV 26.2% 与 J_u 35.6%，同时透明报告固定低增益与稳态误差权衡',
      jumpDocId: 'sat-report-cn',
      jumpPage: 18,
    },
  ],
  rebuildPipeline: [
    'matlab -batch "run(\'RL_Satellite_ThrustLimit_FTC/02_simulink/run_all_experiments.m\')"（执行 E1: S1–S3×9, E1b: S4 千米级高耦合, E2: 加密帕累托, E3: 30-MC×4, E4: Simulink-RK4 核验与 PWPF 调制）',
    'Rscript RL_Satellite_ThrustLimit_FTC/03_r_analysis/01_process_and_tables.R（统计整理、includenan 收敛判定、等 T₁ 帕累托插值、配对 Wilcoxon 检验与中英文同步 LaTeX 制表）',
    'Rscript RL_Satellite_ThrustLimit_FTC/03_r_analysis/02_generate_figures.R & 03_generate_arch_thumbnails.R（生成 8 幅 IEEE 出版级矢量图与 7 幅架构缩略图并同步至稿件和报告目录）',
    'cd RL_Satellite_ThrustLimit_FTC/04_latex_manuscript && pdflatex + bibtex（编译 19 页 IEEEtran 双栏英文投稿稿件，含 36 条本地核验带 DOI 文献）',
    'cd RL_Satellite_ThrustLimit_FTC/report && build.ps1 / build_zh.ps1 / build_supplement.ps1（XeLaTeX 一键同步编译 39 页英文报告、33 页中文报告与 14 页引文佐证补充材料）',
  ],
  archiveEntries: [
    {
      path: 'RL_Satellite_ThrustLimit_FTC/report/面向卫星容错轨道跟踪的饱和感知强化学习控制.pdf',
      category: 'report',
      countSummary: '33 页 / 1.52 MB',
      description: '中文完整技术研究报告（彩色三层级 + 六色语义排版，与二轮审稿数据完全同步）',
      trackId: 'synthesis',
    },
    {
      path: 'RL_Satellite_ThrustLimit_FTC/report/Saturation-Aware_Reinforcement_Learning_for_Fault-Tolerant_Satellite_Orbital_Tracking.pdf',
      category: 'report',
      countSummary: '39 页 / 1.21 MB',
      description: '英文单栏完整技术研究报告（与中文报告及 IEEE 投稿稿 1:1 对齐）',
      trackId: 'synthesis',
    },
    {
      path: 'RL_Satellite_ThrustLimit_FTC/04_latex_manuscript',
      category: 'submission',
      countSummary: '40 文件 (19 页 IEEEtran + 8 矢量图)',
      description: 'IEEEtran 双栏投稿包：主 TeX、分章节源码 sections/、36 条 DOI BibTeX 及同步表格图件',
      trackId: 'paper1',
    },
    {
      path: 'RL_Satellite_ThrustLimit_FTC/report/Citation_Evidence_Supplement.pdf',
      category: 'submission',
      countSummary: '14 页 / 5.81 MB (73 原文高亮图)',
      description: '独立引文佐证与 IEEE/ScienceDirect 查新审计补充材料',
      trackId: 'paper1',
    },
    {
      path: 'RL_Satellite_ThrustLimit_FTC/01_theory',
      category: 'meta',
      countSummary: '3 份理论与核验文档',
      description: 'Complete_Theory_Derivation.md（Lemma 1 与 Theorems 1–3 完整推导）及本地 PDF 提取校验记录',
      trackId: 'paper1',
    },
    {
      path: 'RL_Satellite_ThrustLimit_FTC/02_simulink',
      category: 'code',
      countSummary: '16 MATLAB + 1 Simulink (.slx)',
      description: '45 维状态 Simulink 闭环模型、9 控制器统一内核、RK4 交叉核验、30-MC 与 PWPF 仿真套件',
      trackId: 'paper1',
    },
    {
      path: 'RL_Satellite_ThrustLimit_FTC/02_simulink/data',
      category: 'data',
      countSummary: '13 原始 CSV + Simulink 框图 + 日志',
      description: 'S1–S4 全通道时间序列、加密帕累托扫描、30-MC 汇总、PWPF 与运行日志 run_progress.log',
      trackId: 'paper1',
    },
    {
      path: 'RL_Satellite_ThrustLimit_FTC/03_r_analysis',
      category: 'code',
      countSummary: '3 R 脚本 + 7 汇总 CSV + 16 图表 PDF',
      description: 'R tidyverse 统计检验、等 T₁ 帕累托插值、中英文 LaTeX 自动制表与 ggplot2 出版级绘图流水线',
      trackId: 'paper1',
    },
    {
      path: 'RL_Satellite_ThrustLimit_FTC/review_checks',
      category: 'meta',
      countSummary: '1 MATLAB 复现核查脚本 + 1 CSV',
      description: '二轮审稿独立复现核验脚本与 S1 固定低增益消融比对记录',
      trackId: 'paper1',
    },
    {
      path: 'RL_Satellite_ThrustLimit_FTC/reference',
      category: 'reference',
      countSummary: '36 篇精编高亮 PDF + 索引',
      description: '与正文 References [1]–[36] 严格 1-to-1 对应的本地浏览器下载并高亮标注的原始论文 PDF',
    },
    {
      path: 'reference',
      category: 'reference',
      countSummary: '15 篇前期调研 PDF',
      description: '方向立项与前期综述阶段归档的互联非线性系统及航天器强化学习控制文献（含根目录调研 HTML/MD）',
    },
    {
      path: 'RL_Satellite_ThrustLimit_FTC/README.md',
      category: 'meta',
      countSummary: '完整复现手册',
      description: '工程目录结构说明与 MATLAB / R / LaTeX 全流程一键复现命令',
    },
  ],
  milestones: [
    {
      id: 'ms-sat-round2-audit',
      trackId: 'paper1',
      priority: 'high',
      category: 'verification',
      title: '二轮审稿深度修复与四份 PDF（中英报告 + IEEE 稿件 + 补充材料）全量同步',
      detail:
        '已完成 includenan 调节时间修复、二基函数良态化 (cond=399)、偏移中心椭圆、S4 1.2 km 高耦合场景、30-MC 四控制器配对检验，以及摘要/结论/正文与固定低增益消融和观测器实测误差的完全对齐。',
      defaultDone: true,
      sourceRef: 'RL_Satellite_ThrustLimit_FTC/README.md',
    },
    {
      id: 'ms-sat-author-meta',
      trackId: 'paper1',
      priority: 'high',
      category: 'submission',
      title: '投稿前替换 Anonymous Author 占位符并确认目标期刊模板',
      detail:
        '将 IEEEtran 投稿稿件与中英文报告中的 Anonymous Author 占位作者、基金资助与通信作者信息替换为正式信息，并确认最终投递 IEEE TAES / Aerospace Science and Technology 模板要求。',
      defaultDone: false,
      sourceRef: '04_latex_manuscript/Saturation-Aware_Reinforcement_Learning_for_Fault-Tolerant_Satellite_Orbital_Tracking.tex',
    },
    {
      id: 'ms-sat-online-rl-case',
      trackId: 'paper1',
      priority: 'high',
      category: 'experiment',
      title: '评估是否增补时变代价权重或阶段切换工况以进一步凸显在线评判优势',
      detail:
        '当前固定代价下离线调优固定低增益 SA-NoRL (c₁=0.065) 在 30/30 MC 中能耗更低；若审稿人希望看到在线评判超越任何单一离线固定增益的场景，可补充任务中段切换 Q/R 权重或大幅质量突变实验。',
      defaultDone: false,
      sourceRef: '02_simulink/sat_controller.m & review_checks/',
    },
    {
      id: 'ms-sat-observer-pe',
      trackId: 'paper1',
      priority: 'normal',
      category: 'verification',
      title: '整理弱激励通道（跨迹向/径向）故障辨识误差边界与观测器调参备忘',
      detail:
        'S2 终值 ρ̂ 为 0.431/0.314/0.475 (真值 0.30)，S3 径向与跨迹向偏置估计均值较真值偏低约 31%–37%；已在正文中如实标注并结合持续激励条件解释，必要时可备查投影上界与增益敏感性分析。',
      defaultDone: false,
      sourceRef: '02_simulink/sat_controller.m (Sec. 5.2)',
    },
    {
      id: 'ms-sat-uub-bound',
      trackId: 'paper1',
      priority: 'normal',
      category: 'verification',
      title: '复核 Theorem 3 最终一致有界半径与跨迹向 λ_min = 5.55×10⁻⁴ 的定量紧致性',
      detail:
        '检查审稿人可能追问的 1/λ̲ 缩放系数与弱激励轴 UUB 半径解释，确保理论证明措辞严谨保守且与仿真记录一致。',
      defaultDone: false,
      sourceRef: '01_theory/Complete_Theory_Derivation.md (Theorem 3)',
    },
    {
      id: 'ms-sat-supp-check',
      trackId: 'paper1',
      priority: 'normal',
      category: 'submission',
      title: '投稿系统附件分流检查（正文 PDF 与独立引文佐证材料分离）',
      detail:
        '期刊投稿仅提交 19 页 IEEEtran 主稿（不含任何第三方出版商页面截图）；14 页 Citation_Evidence_Supplement.pdf 仅作为个人内部查新核验与备查档案保留。',
      defaultDone: false,
      sourceRef: 'report/Citation_Evidence_Supplement.pdf',
    },
  ],
};
