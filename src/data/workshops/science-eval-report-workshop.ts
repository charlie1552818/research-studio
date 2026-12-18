import type { DocumentWorkshopGuide } from '../../types/research';

export const scienceEvalReportAWorkshop: DocumentWorkshopGuide = {
  title: '上卷（A 册 P1–P23）边界客体理论、研究设计与实证结果带读台账',
  totalDurationLabel: '90 分钟（上卷核心：微观理论破题 + 30 项编码设计 + 多模态耦合实证）',
  subtitle:
    '精确映射上卷 23 页 PDF 的章节锚点、佐证图 1–10 原文高亮截图、非参数精确检验代码（Python scipy + R 4.6.1 双引擎交叉核验）与审稿高频质疑应答。',
  zones: [
    {
      id: 'za-1',
      code: '模块一',
      timeRange: '0:00–0:20 (20m)',
      pageRange: 'P1–P4',
      startPage: 1,
      title: '微观破题：从宏观代际口号转向边界客体',
      focus:
        'P1 讲清 353 字摘要的三层经验发现；P2–P4 借助佐证图 1 展示国家分类评价顶层部署与粤港澳三法域微观跨越痛点。',
    },
    {
      id: 'za-2',
      code: '模块二',
      timeRange: '0:20–0:45 (25m)',
      pageRange: 'P5–P14',
      startPage: 5,
      title: '理论基座：Star 边界客体与 Carlile 三层知识边界',
      focus:
        'P5–P9 梳理负责任评价与非学术影响证据脉络；P10–P14 精讲四类边界客体（资料库、理想类型、重合边界、标准化表单）与语法—语义—语用三层映射表 1。',
    },
    {
      id: 'za-3',
      code: '模块三',
      timeRange: '0:45–1:05 (20m)',
      pageRange: 'P14–P16',
      startPage: 14,
      title: '编码边界：14 家粤港澳主体、30 项实践与公网合规红线',
      focus:
        '讲透表 2 的 10 项二元编码指标操作性定义，重点强调“严守公网可核验边界、不绕过高校单点登录内网”的学术合规口径。',
    },
    {
      id: 'za-4',
      code: '模块四',
      timeRange: '1:05–1:30 (25m)',
      pageRange: 'P17–P23',
      startPage: 17,
      title: '实证结果：三级阶梯、E3×S1 耦合与四类微观模式',
      focus:
        '表 3–4 与图 1 亮出三大短板（E4=50%、S2=50%、R2=43.3%）；表 5 揭示 E3×S1 耦合（φ=+0.523, p=0.0394）；表 6–7 与佐证图 10、图 2 完成纵向演化与模式互证。',
    },
  ],
  pageGuides: [
    {
      pages: [1],
      pageLabel: '第 1 页',
      zoneId: 'za-1',
      title: '匿名标题、中英文摘要与核心量化坐标',
      minutes: 8,
      strategy: '开场抓住“微观器物切入 + 零引文指标体系 + 粤港澳三法域比较”三个识别度最高的贡献点。',
      annotations: [
        {
          id: 'pa1-1',
          location: '第 1 页 · 主标题与摘要首句',
          anchors: [
            '边界客体视域下粤港澳大湾区高校科研人才多源异构评价的跨越机制、协同特征与优化路径',
            '代表作档案、社会影响个案与转化台账等微观边界客体',
          ],
          blocks: [
            {
              tag: 'must-explain',
              body: '开场明确本文彻底摒弃论文被引频次、期刊影响因子等传统文献计量口径，将研究镜头拉近到评审现场真实流转的“微观边界客体”（代表作陈述、4 页影响个案模板、样机鉴定单、转化台账与跨境代表作菜单）。',
            },
            {
              tag: 'highlight',
              body: '全文严格按双盲审稿规范完全匿名化处理（零作者姓名、单位、基金与简介泄露），且无任何“而非 / 并非”防御性句式。',
            },
          ],
        },
        {
          id: 'pa1-2',
          location: '第 1 页 · 摘要实证核心数字',
          anchors: [
            '96.7%的实践组合两类及以上非引文边界客体',
            '双侧精确Fisher检验p值为0.0394',
            '跨法域协同互认（43.3%，精确检验p值为0.0105）',
          ],
          blocks: [
            {
              tag: 'code',
              body: '全部统计数字由 journal/database/code/01_build_and_analyze_gba_data.py 与 02_verify_gba_stats.R 双引擎独立计算并逐项对齐 database/results/summary_stats.json。',
            },
          ],
        },
      ],
    },
    {
      pages: [2, 3, 4],
      pageLabel: '第 2–4 页',
      zoneId: 'za-1',
      title: '引言（399 字精炼破题）与佐证图 1 官方政策及文献高亮',
      minutes: 10,
      annotations: [
        {
          id: 'pa2-1',
          location: '第 2 页 · 引言正文',
          anchors: [
            '高校科研人才评价长期受单一量化控制取向束缚',
            '多模态评价证据何以跨越学术同行、产业用户、行政管理与跨境法域之间的认知与利益边界',
          ],
          blocks: [
            {
              tag: 'must-explain',
              body: '引言严格控制在约 400 字，一步到位提出核心研究问题：当高校取消唯 SCI 前置门槛并引入多模态非引文证据后，这些异构材料依靠什么微观载体跨越学科、产业、行政与粤港澳三法域边界？',
            },
          ],
        },
      ],
    },
    {
      pages: [10, 11, 12, 13, 14],
      pageLabel: '第 10–14 页',
      zoneId: 'za-2',
      title: '1.2–1.3 边界客体与三层知识边界理论及表 1 映射框架',
      minutes: 18,
      annotations: [
        {
          id: 'pa10-1',
          location: '第 10–12 页 · Star & Griesemer (1989) 与 Carlile (2004) 原文高亮佐证',
          anchors: [
            '边界客体（boundary objects）',
            '语法边界（syntactic boundary）',
            '语义边界（semantic boundary）',
            '语用边界（pragmatic boundary）',
          ],
          blocks: [
            {
              tag: 'highlight',
              body: '佐证图 6 完整呈现 Star & Griesemer (1989, SSS) 首页摘要关于四类边界客体（repositories, ideal types, coincident boundaries, standardized forms）与 Carlile (2004, Organization Science) 三层知识边界的连续荧光高亮原文。',
            },
            {
              tag: 'must-explain',
              body: '讲清表 1（第 14 页）的四层映射：①语法层看分类词典 V1、结构化表单 E1 与数字资料库 E4；②语义层看转化台账 E2、质性影响客体 E3 与多元评委 S1；③语用层看长周期容错 V2 与程序救济 S2；④跨时域/法域层看跨年度修订 R1 与粤港澳互认 R2。',
            },
          ],
        },
      ],
    },
    {
      pages: [14, 15, 16],
      pageLabel: '第 14–16 页',
      zoneId: 'za-3',
      title: '2.1–2.3 样本构成、表 2 操作性定义与公网可核验边界',
      minutes: 15,
      annotations: [
        {
          id: 'pa15-1',
          location: '第 15–16 页 · 表 2 与公开口径声明',
          anchors: [
            '本研究严守学术合规规范，不对任何受限校内内网采取绕过访问',
            '公开可核验制度配置水平',
          ],
          blocks: [
            {
              tag: 'defense',
              body: '若审稿人问“某校内网其实有电子系统或申诉细则，为何编码为 0？”——直接指第 16 页公开口径边界段落：全部 300 个单元格严格以公网正式披露的官方文件为唯一判据，表征“公开可核验制度配置水平”，绝不作主观臆断或越权抓取。',
            },
          ],
        },
      ],
    },
    {
      pages: [17, 18, 19],
      pageLabel: '第 17–19 页',
      zoneId: 'za-4',
      title: '3.1–3.2 三级阶梯分布（表 3–4、图 1）与多模态耦合检验（表 5）',
      minutes: 20,
      annotations: [
        {
          id: 'pa18-1',
          location: '第 18–19 页 · 表 4、图 1 与表 5',
          anchors: [
            '校级数字资料库支撑 E4 仅为 50.0%',
            '被评价者参与及程序救济 S2 仅为 50.0%',
            '粤港澳协同互认 R2 仅为 43.3%',
            '四格表相关系数为 0.523，双侧精确 p 值为 0.0394',
          ],
          blocks: [
            {
              tag: 'highlight',
              body: '两大核心统计发现：①校内语法与语义指标在粤港两地高度趋同（综合得分 Mann-Whitney p=0.9557），真正显著分化在跨法域层 R2（23.1% vs 41.7% vs 100.0%，2×3 Fisher p=0.0105）；②非结构化质性客体 E3 与多元评审主体 S1 显著正耦合（φ=+0.523, p=0.0394）。',
            },
          ],
        },
      ],
    },
    {
      pages: [20, 21, 22, 23],
      pageLabel: '第 20–23 页',
      zoneId: 'za-4',
      title: '3.3–3.4 六条纵向修订轨迹（表 6、佐证图 10）与四类典型模式（表 7、图 2）',
      minutes: 19,
      annotations: [
        {
          id: 'pa21-1',
          location: '第 21–23 页 · 表 6、佐证图 10、表 7 与图 2',
          anchors: [
            '南方科技大学工学院',
            '香港教资会研究评审工作',
            '社会影响循证型',
            '跨境资格贯通型',
          ],
          blocks: [
            {
              tag: 'must-explain',
              body: '佐证图 10 直接展示华南理工（E01）、南科大工学院 2026 修订版（E09）、香港 RAE 2026 指引（E17）与广东粤人社发〔2023〕26 号（E29）四份一手官方原件高亮，实证还原边界客体从“破除单维门槛”向“程序定型与跨法域互认”迭代的微观轨迹。',
            },
          ],
        },
      ],
    },
  ],
  cleaningLogic: [
    {
      stage: '阶段 1：粤港澳 14 家机构公开制度与官方原件采集',
      scriptRef: '01_build_and_analyze_gba_data.py',
      archiveRelPath: 'journal/database/code/01_build_and_analyze_gba_data.py',
      scale: '30 项公开实践 / 13 份官方归档 PDF + 36 篇学术与政策文献 PDF',
      concurrency: '100% 浏览器实名会话合规检索归档',
      rules: [
        '覆盖广东内地 5 校（华工、中大、广工大、南科大、深大）、港澳 5 校及香港教资会、港科大（广州）与广东省 2 项大湾区职称试点',
        '剔除纯礼节性新闻报道与无实质评审条款的转发通知，仅保留具备明确边界客体形态、评审程序或可核验实施记录的制度实践',
        '严守校园网访问边界：遇校内单点登录（SSO）受限细则一律按“公网未披露（0）”编码，零越权绕过',
      ],
      auditProof: 'journal/database/02_gba_30_evaluation_full_records.json 完整记录每项实践的官方文号、核验 URL 与证据摘录',
      jumpPage: 14,
    },
    {
      stage: '阶段 2：10 项微观边界跨越指标双轮编码与 R/Python 双引擎精确检验',
      scriptRef: '02_verify_gba_stats.R',
      archiveRelPath: 'journal/database/code/02_verify_gba_stats.R',
      scale: '30 × 10 = 300 个二元编码单元格',
      concurrency: 'Python scipy.stats 与 R 4.6.1 fisher.test / kruskal.test 独立交叉复核',
      rules: [
        '按语法层（V1, E1, E4）、语义层（E2, E3, S1）、语用层（V2, S2）、跨期与跨法域层（R1, R2）汇总子维度与 10 分制综合得分',
        '采用 2×3 与 2×2 精确 Fisher 检验测度跨法域差异，避免小样本渐近卡方近似偏误',
        '采用 Kruskal-Wallis H 检验与 Mann-Whitney U 检验复核维度得分分布，Python 与 R 输出至小数点后 4 位 100% 一致',
      ],
      auditProof: 'journal/database/results/summary_stats.json 与 Table3–Table5 CSV 全量留存',
      jumpPage: 16,
    },
    {
      stage: '阶段 3：像素级防切字荧光高亮裁图与三稿同源构建',
      scriptRef: '05_build_highlighted_report.py',
      archiveRelPath: 'journal/database/code/05_build_highlighted_report.py',
      scale: '36 幅文献/政策截图 + 7 幅大湾区官方制度截图 = 43 幅佐证图面板',
      concurrency: '单一信源同时生成双栏 LaTeX、单栏 Word 与 A/B 双卷原版模板报告',
      rules: [
        '合并同行相邻 OCR 词框形成平滑连续整句荧光高亮带，并通过像素级行白边检测消除扫描件顶底切字',
        '自动审计摘要字数（353 字）、引言字数（399 字）、零防御性表达、零引文指标残留、括号规范与全匿名化检查',
        '智能识别章节与佐证图组边界，在第 23/24 页（第三、四章交界处）无损拆分为 A_（23 页）与 B_（18 页）双卷 PDF',
      ],
      auditProof: '04_build_latex_and_word.py 质量门禁输出 ALL HARD QUALITY GATES PASSED (0 VIOLATIONS)',
      jumpPage: 22,
    },
  ],
  codeScripts: [
    {
      step: 'Step 1 · 30 项实践编码库构建与精确统计检验',
      script: '01_build_and_analyze_gba_data.py',
      archiveRelPath: 'journal/database/code/01_build_and_analyze_gba_data.py',
      ioSummary: '输出 01_gba_30_evaluation_coding.csv、02_gba_30_evaluation_full_records.json 及 Table3/4/5/AppendixA1/summary_stats.json',
      keyLines: ['N=30 项粤港澳公开制度逐条证据字典', '2×3 Fisher 精确检验与 E3×S1 耦合检验'],
    },
    {
      step: 'Step 2 · R 4.6.1 非参数统计独立交叉复核',
      script: '02_verify_gba_stats.R',
      archiveRelPath: 'journal/database/code/02_verify_gba_stats.R',
      ioSummary: '读取 01_gba_30_evaluation_coding.csv，独立复算全部 Fisher / Kruskal-Wallis / Mann-Whitney p 值并与 Python 逐项比对',
      keyLines: ['fisher.test(..., workspace=2e7)', 'kruskal.test & wilcox.test 双侧精确核验'],
    },
    {
      step: 'Step 3 · 300 DPI 黑白矢量级理论与实证配图生成',
      script: '03_generate_figures.R',
      archiveRelPath: 'journal/database/code/03_generate_figures.R',
      ioSummary: '生成 fig1_eval_process.png（图 2）、fig2_eval_mechanism.png（图 3）与 fig3_gba_profile.png（图 1）并同步至四处图库',
      keyLines: ['五阶段边界客体运行流图', '语法—语义—语用三列递进跨越机制图', '10 指标覆盖率与三板块分组条形图'],
    },
    {
      step: 'Step 4 · 双栏期刊 LaTeX 与单栏范文版 Word 同源生成及门禁审计',
      script: '04_build_latex_and_word.py',
      archiveRelPath: 'journal/database/code/04_build_latex_and_word.py',
      ioSummary: '读取 manuscript_content.py 与 manuscript_refs_and_tables.py，执行零违规门禁审计并生成匿名版 .tex 与 .docx',
      keyLines: ['36/36 本地文献 1:1 映射核验', '中文避头尾 kinsoku 与三线表防断行配置'],
    },
    {
      step: 'Step 5 · 43 幅整句高亮佐证图渲染与原版模板 A/B 报告生成',
      script: '05_build_highlighted_report.py',
      archiveRelPath: 'journal/database/code/05_build_highlighted_report.py',
      ioSummary: '还原 PingFangSC + FuturaLT 六色语义模板，输出 43 幅 PIL 高亮截图并编译拆分 A_ / B_ 双卷报告',
      keyLines: ['merge_same_line_rects 连续高亮带', 'trim_sliced_text_rows 像素级防切行'],
    },
  ],
  hiddenPitfalls: [
    {
      id: 'pit-1',
      title: '分析单位口径：30 项“公开评价制度/专项实践”与“14 家机构主体”的区分',
      answer:
        '同一高校在长聘晋升、职务科技成果转化、工程博士实践成果答辩与社会影响评估等不同场域创设了独立边界客体与评审程序，因此按独立制度实践编码（N=30），并在表 3 中清晰汇报每家机构所含实践项数与均值。',
      jumpPage: 15,
    },
    {
      id: 'pit-2',
      title: '公网未披露（0）与高校内网实际存续制度的解释边界',
      answer:
        '如深大公文通、港大/科大/理大/澳科大校内 SSO 页面未向公网开放细则，编码统一记 0，正文明确将其界定为“公开可核验制度配置水平”，避免推断过度。',
      jumpPage: 16,
    },
    {
      id: 'pit-3',
      title: '小样本显著性口径：全部采用精确 Fisher 检验与非参数秩和检验',
      answer:
        '针对 N=30 及三板块（13 / 12 / 5）结构，全文不依赖大样本正态近似或普通皮尔逊卡方，统一汇报双侧精确 Fisher p 值与 Kruskal-Wallis 精确秩和统计量。',
      jumpPage: 16,
    },
  ],
  defenseQas: [
    {
      num: 1,
      question: '为什么要从“边界客体与知识边界理论”切入高校科研人才评价，相比第四代评价理论有什么优势？',
      answer:
        '第四代评价理论偏重宏观建构主义哲学宣示，难以解释具体材料在评审现场如何运作；而边界客体理论（Star & Griesemer, 1989）与三层知识边界模型（Carlile, 2004）直接聚焦代表作档案、4 页影响个案模板、样机鉴定单和 17 类代表作菜单等微观器物，能够精确剖析它们如何在语法传输、语义阐释与语用利益调适三个层级跨越学科、产业、行政与粤港澳三法域边界。',
      jumpPage: 10,
      pageHint: '上卷 P10–P14（1.2–1.3 节与表 1）',
    },
    {
      num: 2,
      question: '样本量 N=30 是否偏小？如何保证统计推断的严谨性？',
      answer:
        '本研究并非抽样问卷调查，而是对粤港澳大湾区 10 所代表性高校、香港教资会及广东省跨境试点截至 2026 年底公开可核验非引文评价制度的系统编码普查式梳理；统计上严格采用双侧精确 Fisher 检验与 Kruskal-Wallis 非参数检验，并与 6 条跨年度制度修订轨迹及 4 类微观模式定性证据三角互证。',
      jumpPage: 16,
      pageHint: '上卷 P16–P18（2.3 节、表 3–4）',
    },
    {
      num: 3,
      question: '实证发现广东内地高校与港澳高校在综合得分上无显著差异（p=0.9557），那粤港澳评价差异究竟体现在哪？',
      answer:
        '这正是本文纠正刻板印象的关键发现：经过近六年“破五唯”与分类改革，内地头部高校在校内语法定轨（V1=100%）与语义多元评议（S1=84.6%）上已与港澳高度趋同；真正的制度断层集中在“跨法域协同互认 R2”（内地常态评聘仅 23.1% vs 跨境试点 100.0%，p=0.0105）。',
      jumpPage: 18,
      pageHint: '上卷 P18（表 4 与图 1b）',
    },
    {
      num: 4,
      question: '为什么非结构化质性证据（E3）必须与多元评审主体（S1）配套（p=0.0394）？',
      answer:
        '按照 Carlile 语义边界理论，4 页社会影响个案或工程样机陈述具有高度情境异质性，单一学术小同行难以独立核验其产业或公共政策实效；唯有引入产业专家、技术转移机构与非学术用户协同转译，高可塑性语义客体才能转化为公认的晋升依据。',
      jumpPage: 19,
      pageHint: '上卷 P19（3.2 节与表 5）',
    },
  ],
};

export const scienceEvalReportBWorkshop: DocumentWorkshopGuide = {
  title: '下卷（B 册 P1–P18 / 原页码 P24–P41）三层跨越机制、优化路径与全量索引台账',
  totalDurationLabel: '60 分钟（下卷核心：图 3 三层跨越机制 + 三大短板治理路径 + 30 项编码附表与 36 篇原件溯源）',
  subtitle:
    '精确映射下卷 18 页 PDF（对应总报告第 24–41 页）的语法—语义—语用深度机制剖析、大湾区跨法域互认对策、附表 A1 完整编码矩阵与参考文献防伪核验。',
  zones: [
    {
      id: 'zb-1',
      code: '模块五',
      timeRange: '0:00–0:25 (25m)',
      pageRange: 'P1–P8 (原 P24–P31)',
      startPage: 1,
      title: '三层跨越机制与跨法域协同特征（第四章 + 图 3）',
      focus:
        '结合图 3 三列机制框图与佐证图 11–17，逐层拆解语法层“词典完备但资料库滞后”、语义层“质性客体与多元评委耦合”、语用层“容错扩围但程序救济滞后”以及跨法域“试点菜单桥接”。',
    },
    {
      id: 'zb-2',
      code: '模块六',
      timeRange: '0:25–0:45 (20m)',
      pageRange: 'P9–P12 (原 P32–P35)',
      startPage: 9,
      title: '靶向三大短板的三条微观优化路径（第五章）',
      focus:
        '严格一短板一对策：5.1 伴随式数字资料库（治 E4=50%）、5.2 程序型边界客体与救济闭环（治 S2=50%）、5.3 跨法域互认菜单向校内常态制度扩散（治内地 R2=23.1%）。',
    },
    {
      id: 'zb-3',
      code: '模块七',
      timeRange: '0:45–1:00 (15m)',
      pageRange: 'P13–P18 (原 P36–P41)',
      startPage: 13,
      title: '结语贡献、附表 A1 30 项完整索引与 36 篇文献溯源',
      focus:
        'P13 提炼微观器物视角边际贡献；P14–P15 随时响应对任意编号 E01–E30 原始编码的现场核查；P16–P18 核验 36 篇浏览器归档文献。',
    },
  ],
  pageGuides: [
    {
      pages: [1, 2],
      pageLabel: '第 1–2 页（原 P24–P25）',
      zoneId: 'zb-1',
      title: '第四章总论、图 3 三层跨越机制框图与 4.1 语法边界跨越',
      minutes: 10,
      annotations: [
        {
          id: 'pb2-1',
          location: '第 2 页 · 图 3 与 4.1 语法边界跨越',
          anchors: [
            '语法词典与语义评议率先突破、数字资料库与语用救济互认相对滞后',
            '规则词典完备、数字资料库滞后',
          ],
          blocks: [
            {
              tag: 'must-explain',
              body: '指着图 3 的三列递进结构讲解：V1=100% 说明高校在文件文本层面已建好“分类词典”，但 E4=50%（尤其 E2+E3 转化流仅 25%）暴露出缺乏校级资料库型边界客体支撑，导致评审前手工重复填表成本高企。',
            },
          ],
        },
      ],
    },
    {
      pages: [4, 5, 7],
      pageLabel: '第 4–8 页（原 P27–P31）',
      zoneId: 'zb-1',
      title: '4.2 语义耦合阐释、4.3 语用救济张力与 4.4 跨法域重合边界客体',
      minutes: 15,
      annotations: [
        {
          id: 'pb5-1',
          location: '第 5–8 页 · 4.3 与 4.4 节',
          anchors: [
            '多元评审主体 S1 覆盖率达 90.0%，而被评价者参与及程序救济 S2 仅为 50.0%，两者相差 40.0 个百分点',
            '重合边界型客体',
          ],
          blocks: [
            {
              tag: 'highlight',
              body: '精准回应 Zhao 等 (2026, Higher Education) 关于“破五唯后自由裁量权扩张”的担忧：当评委越多元（90%），若缺少推荐回避、现场答辩与正式申诉等程序型边界客体（50%），受评学者反而面临语用不安全感。',
            },
            {
              tag: 'must-explain',
              body: '点亮 4.4 节核心概念“重合边界型客体（coincident boundaries）”：广东省 17 类代表作菜单与港澳学会联合举荐表在不触动三地底层人事法规的前提下，充当了双向折算接口。',
            },
          ],
        },
      ],
    },
    {
      pages: [9, 10, 11, 12],
      pageLabel: '第 9–12 页（原 P32–P35）',
      zoneId: 'zb-2',
      title: '5.1–5.3 伴随式数字资料库、程序救济闭环与跨法域互认指南',
      minutes: 18,
      annotations: [
        {
          id: 'pb9-1',
          location: '第 9–11 页 · 三条优化路径',
          anchors: [
            '评审前集中填表',
            '履职中伴随沉淀',
            '必须同步创设规范化的程序型边界客体以约束自由裁量风险',
            '将省级试点验证有效的“重合边界客体”向高校常态评聘制度扩散',
          ],
          blocks: [
            {
              tag: 'must-explain',
              body: '三条对策与前文三个 ≤50% 的实证短板严格一一咬合，绝无脱离实证泛谈宏观口号：E4(50%) → 5.1 统一元数据伴随汇集（港大 RIMS / 澳大 RSMS / 南科大区块链范式）；S2(50%) → 5.2 推荐回避表+现场鉴定单+第三方复审；R2(43.3%/内地23.1%) → 5.3 湾区非引文成果互认对照指南与校内跨境合作专章。',
            },
          ],
        },
      ],
    },
    {
      pages: [13, 14, 15, 16],
      pageLabel: '第 13–18 页（原 P36–P41）',
      zoneId: 'zb-3',
      title: '结语、附表 A1（E01–E30 逐项编码）与 36 篇归档参考文献',
      minutes: 17,
      annotations: [
        {
          id: 'pb14-1',
          location: '第 14–15 页 · 附表 A1',
          anchors: ['E01', 'E09', 'E17', 'E26', 'E29', 'E30'],
          blocks: [
            {
              tag: 'code',
              body: '附表 A1 完整公开 E01–E30 每项实践的年份、机构、制度名称、已公开核验指标串与 10 分制综合得分，与 journal/database/01_gba_30_evaluation_coding.csv 逐行对应。',
            },
          ],
        },
      ],
    },
  ],
  codeScripts: [
    {
      step: 'Step 1 · 附表 A1 与表 3–5 统计源生成',
      script: '01_build_and_analyze_gba_data.py',
      archiveRelPath: 'journal/database/code/01_build_and_analyze_gba_data.py',
      ioSummary: '生成 AppendixA1_full_index.csv 与 summary_stats.json',
      keyLines: ['E01–E30 编码矩阵导出', '跨法域 Fisher 检验 p=0.0105'],
    },
    {
      step: 'Step 2 · 三层机制图（图 3）与流程框图（图 2）绘制',
      script: '03_generate_figures.R',
      archiveRelPath: 'journal/database/code/03_generate_figures.R',
      ioSummary: '输出 300 DPI 纯黑白锐角框矢量级配图 fig2_eval_mechanism.png',
      keyLines: ['语法—语义—语用三列递进框图', '跨年度定型反馈闭环'],
    },
  ],
  hiddenPitfalls: [
    {
      id: 'pit-b1',
      title: '下卷阅读器页码换算：PDF 页码 P1–P18 对应报告印刷页码 P24–P41',
      answer:
        '因完整段落高亮佐证报告图文体量较大，按第三、四章自然边界拆为上卷 A（印刷页 1–23）与下卷 B（印刷页 24–41）；在线阅读器左侧目录已精确绑定下卷 PDF 物理页码 1–18。',
      jumpPage: 1,
    },
  ],
  defenseQas: [
    {
      num: 1,
      question: '强化校级数字资料库（5.1 节）会不会滑向新的“算法打分控制”或“数字泰勒制”？',
      answer:
        '5.1 节明确划定了莱顿宣言红线：数字资料库仅承担多模态非引文材料的伴随式沉淀、真实性交叉核验、利益冲突筛查与盲审派发（语法层减负），严禁以黑箱算法评分替代专家委员会的语义情境判读。',
      jumpPage: 9,
      pageHint: '下卷 P9（原 P32，5.1 节第二点）',
    },
    {
      num: 2,
      question: '大湾区“一国两制、三法域”人事法规不同，校内常态评聘如何落地跨境互认（5.3 节）？',
      answer:
        '无需修改三地底层人事法律，而是推广广东省试点已验证成功的“重合边界型客体”——研制分学科非引文成果互认对照菜单，将香港 RAE 4 页社会影响个案、澳门专利三审记录与内地工程样机及转化台账纳入双向等效采信目录，并在高校年度修订（R1=96.7%）中增设跨境联聘合作专章。',
      jumpPage: 11,
      pageHint: '下卷 P11（原 P34，5.3 节）',
    },
  ],
};
