/** 各维度等级题与治理红线的双语内容和稳定题号。 */
const dimensions = [
  {
    id: "tech",
    num: "01",
    iconKey: "cpu",
    name: {
      zh: "技术与智能体底座",
      en: "Technology & Agentic Architecture",
    },
    shortName: {
      zh: "技术与平台",
      en: "Tech & Agentic",
    },
    subtitle: {
      zh: "AI Gateway · LLMOps / AgentOps · 智能体身份与安全边界",
      en: "AI Gateway · LLMOps / AgentOps · Agent Identity & Zero-Trust",
    },
    indicators: [
      {
        id: "t1",
        code: "1.1",
        iconKey: "plug",
        name: {
          zh: "工具形态与智能体接入",
          en: "Tooling Modality & Agentic Integration",
        },
        levels: [
          {
            zh: "员工自发使用公网免费或个人付费工具，企业无官方统一入口（影子 AI 蔓延）",
            en: "Employees use public free or personal paid AI tools ad hoc; no official enterprise portal (Shadow AI)",
          },
          {
            zh: "零散采购若干部门级单点 SaaS 账号，各系统彼此割裂、重复建设",
            en: "Scattered department-level SaaS subscriptions or isolated point tools with duplicated spend",
          },
          {
            zh: "建成统一企业 AI 门户与多模型网关（AI Gateway），完成影子流量合规“收编”",
            en: "Unified enterprise AI portal and multi-model AI Gateway channeling shadow usage into governed access",
          },
          {
            zh: "通过 API / 智能助手 / 标准工具协议将 AI 能力深度嵌入 ELN、RIM、EDC 等核心业务系统",
            en: "AI deeply embedded into core systems (ELN, RIM, EDC, QMS, ERP) via APIs, embedded assistants, and tool connectors",
          },
          {
            zh: "AI-Native 多智能体协同网格（Multi-Agent Mesh），早研接通自动化湿实验设备（Lab-in-the-Loop）",
            en: "AI-Native Multi-Agent Mesh orchestrating cross-system workflows and Lab-in-the-Loop robotic instruments",
          },
        ],
        l5Spotlight: {
          zh: "L5 前沿参考：智能体具备规划、工具调用与跨系统协作能力，打通计算设计—自动化合成/筛选闭环。",
          en: "L5 Reference: Autonomous agent teams plan, invoke standardized tools, and drive closed-loop DMTA lab automation.",
        },
      },
      {
        id: "t2",
        code: "1.2",
        iconKey: "sliders",
        name: {
          zh: "模型工程与推理运维（LLMOps & AgentOps）",
          en: "Model Engineering, LLMOps & AgentOps",
        },
        levels: [
          {
            zh: "无任何模型工程管控，完全依赖外部公网黑盒服务",
            en: "Zero engineering governance; complete reliance on external public black-box chat services",
          },
          {
            zh: "仅做简单提示词模板或单点静态知识库问答（基础 RAG）",
            en: "Basic prompt templates or single-folder RAG bots without systematic quality evaluation",
          },
          {
            zh: "具备多模型路由、Token 成本分摊监控与核心场景黄金评测集",
            en: "Multi-model routing, token cost attribution/quotas, and baseline golden evaluation datasets",
          },
          {
            zh: "建立完整 LLMOps 流水线：幻觉/漂移持续监控、上线回归评测与生产模型版本冻结",
            en: "Production LLMOps with hallucination/drift telemetry, automated regression evals, and GxP model version pinning",
          },
          {
            zh: "通用前沿推理模型 + 生物科学基础模型（蛋白/基因/分子）协同微调与 Agent 轨迹自优化闭环",
            en: "Frontier reasoning models orchestrated alongside domain bio-foundation models with continuous AgentOps trajectory tuning",
          },
        ],
        l5Spotlight: {
          zh: "L5 前沿标杆：融合语言推理模型与生物序列/结构大模型，对多步智能体推理链路进行可观测评估与自演进。",
          en: "L5 Frontier Benchmark: Hybrid orchestration of frontier LLMs + scientific bio-models with full AgentOps observability.",
        },
      },
      {
        id: "t3",
        code: "1.3",
        iconKey: "lock",
        name: {
          zh: "安全、身份与智能体权限隔离",
          en: "Security, Agent Identity & Access Isolation",
        },
        levels: [
          {
            zh: "公网裸奔，无防泄密（DLP）拦截或调用审计手段",
            en: "Unprotected public usage with no DLP interception or prompt/output audit logs",
          },
          {
            zh: "仅靠共享账号密码或员工口头保密约定，缺乏底层技术隔离",
            en: "Basic password sharing or verbal confidentiality reminders without technical enforcement",
          },
          {
            zh: "专有云/私有化部署，签署零数据留存（Zero Data Retention）协议并配置基础 DLP",
            en: "Private/VPC cloud endpoints under Zero Data Retention agreements with baseline DLP keyword blocking",
          },
          {
            zh: "细粒度 RBAC 文档/记录级权限实时继承（与源业务系统一致）+ 全链路不可篡改日志",
            en: "Fine-grained source-system RBAC inheritance at document/row level plus immutable end-to-end audit logs",
          },
          {
            zh: "零信任智能体身份治理（Agent Identity）：每个 Agent 具备独立受控身份、最小权限令牌与跨法域算力围栏",
            en: "Zero-trust Agent Identity governance: dedicated agent principals, scoped ephemeral tokens, and geo-fenced compute policies",
          },
        ],
        l5Spotlight: {
          zh: "L5 前沿标杆：将智能体纳入企业 IAM 身份体系独立纳管，高风险动作强制触发人工授权（Human-in-the-Loop）令牌。",
          en: "L5 Frontier Benchmark: First-class IAM identities for every agent with cryptographic HITL step-up authorization.",
        },
      },
    ],
  },
  {
    id: "data",
    num: "02",
    iconKey: "database",
    name: {
      zh: "科学数据与知识底座",
      en: "Scientific Data & FAIR Ontology",
    },
    shortName: {
      zh: "数据基础",
      en: "Data & Ontology",
    },
    subtitle: {
      zh: "多模态知识湖仓 · FAIR & CDISC/IDMP · 语义本体与隐私分级",
      en: "Multimodal Lakehouse · FAIR & CDISC/IDMP · Enterprise Ontology",
    },
    indicators: [
      {
        id: "d1",
        code: "2.1",
        iconKey: "layers",
        name: {
          zh: "多模态数据覆盖与实验回流",
          en: "Multimodal Coverage & Wet-Dry Feedback Loop",
        },
        levels: [
          {
            zh: "仅限员工手动复制粘贴的零散文档段落或本地文件",
            en: "Ad-hoc copy-pasted text snippets or local files uploaded manually by individuals",
          },
          {
            zh: "单部门静态文档库（如一批 PDF 医学文献、SOP 或产品手册）",
            en: "Single-department static document folders (e.g., isolated PDF literature, SOPs, or product brochures)",
          },
          {
            zh: "跨部门非结构化文档与企业知识库打通，形成统一检索底座",
            en: "Cross-functional unstructured knowledge repositories indexed into a unified enterprise search layer",
          },
          {
            zh: "打通核心结构化/半结构化业务系统（ELN、LIMS、EDC、CTMS、RIM、QMS、ERP）",
            en: "Live pipelines connecting core structured systems (ELN, LIMS, EDC, CTMS, RIM, QMS, ERP)",
          },
          {
            zh: "干湿实验闭环数据飞轮：高通量仪器流数据、阴性/失败实验记录与真实世界数据（RWD）自动回流",
            en: "Automated wet-dry lab data flywheel capturing raw instrument streams, negative assay results, and RWD in real time",
          },
        ],
        l5Spotlight: {
          zh: "L5 前沿标杆：连“失败实验与阴性对照数据”都结构化沉淀回流，成为企业独有的专有科学模型燃料。",
          en: "L5 Frontier Benchmark: Systematic capture of negative/failed experiments fuels proprietary scientific AI advantage.",
        },
      },
      {
        id: "d2",
        code: "2.2",
        iconKey: "gitMerge",
        name: {
          zh: "FAIR 标准化与生物医药语义本体",
          en: "FAIR Standards & Life-Sciences Semantic Ontology",
        },
        levels: [
          {
            zh: "数据杂乱无清洗，复杂图谱/扫描件/化学结构与临床表格难以解析",
            en: "Unstructured messy files; scanned PDFs, chemical structures, and clinical tables fail parsing",
          },
          {
            zh: "仅针对单一 PoC 试点项目临时做一次性手工清洗与切片标注",
            en: "One-off manual cleaning and chunking performed only for isolated PoC demos",
          },
          {
            zh: "建立企业核心数据目录、元数据规范与多模态版面解析流水线",
            en: "Enterprise data catalog, metadata standards, and automated multimodal layout/table parsing pipelines",
          },
          {
            zh: "全面对齐 FAIR 原则及 CDISC（SDTM/ADaM）、FHIR、IDMP、MedDRA 等行业标准",
            en: "Aligned with FAIR principles and industry standards (CDISC SDTM/ADaM, HL7 FHIR, ISO IDMP, MedDRA)",
          },
          {
            zh: "构建企业级生命科学语义本体层（Enterprise Ontology）：靶点—化合物—试验—不良事件—商业全图谱互联且 Agent-Ready",
            en: "Unified Life-Sciences Semantic Ontology linking Target–Molecule–Trial–Batch–Safety–HCP entities for multi-hop agent reasoning",
          },
        ],
        l5Spotlight: {
          zh: "L5 前沿标杆：用业务语义本体（Ontology）取代扁平表连接，让智能体具备跨研发、临床、质量的零歧义多跳推理能力。",
          en: "L5 Frontier Benchmark: Enterprise semantic ontology eliminates schema ambiguity for multi-hop agentic reasoning.",
        },
      },
      {
        id: "d3",
        code: "2.3",
        iconKey: "fileCheck",
        name: {
          zh: "数据分类分级、PHI 隐私与跨境合规",
          en: "Data Classification, PHI Privacy & Cross-Border Control",
        },
        levels: [
          {
            zh: "无数据分级标签，存在临床隐私或未公开分子专利外泄风险",
            en: "No data classification tags; acute risk of leaking clinical PHI or unpublished molecular IP",
          },
          {
            zh: "制度上原则性禁止上传机密，但缺乏清晰分级清单与系统自动拦截",
            en: "Written policy bans uploading secrets, but lacks clear tier criteria or automated technical blocking",
          },
          {
            zh: "明确红/黄/绿三级数据资产清单，推理链路自动识别并脱敏 PII 与敏感实体",
            en: "Explicit Red/Amber/Green data classification with automated PII/entity redaction in AI pipelines",
          },
          {
            zh: "临床受试者隐私（PHI）去标识化、人类遗传资源（HGR）与多国数据跨境驻留合规管控",
            en: "Automated clinical PHI de-identification, Human Genetic Resources (HGR), and cross-border data residency enforcement",
          },
          {
            zh: "策略驱动的动态上下文沙箱与机密计算：按智能体任务、角色与法域实时裁剪可见上下文范围",
            en: "Policy-as-code dynamic context sandboxing & confidential computing scoping data visibility per agent task and jurisdiction",
          },
        ],
        l5Spotlight: {
          zh: "L5 前沿标杆：合规规则代码化（Policy-as-Code），多国多中心临床与合作管线数据“可用不可泄”。",
          en: "L5 Frontier Benchmark: Policy-as-code context scoping enables global multi-center collaboration without raw data exposure.",
        },
      },
    ],
  },
  {
    id: "usecase",
    num: "03",
    iconKey: "flask",
    name: {
      zh: "价值链场景与人机协同范式",
      en: "Value-Chain Scenarios & Agentic Workflows",
    },
    shortName: {
      zh: "业务场景",
      en: "Use Cases & ROI",
    },
    subtitle: {
      zh: "全价值链纵深 · 人机协同编排 · 管线价值度量",
      en: "End-to-End Value Chain · Human-Agent Teaming · Pipeline Economics",
    },
    indicators: [
      {
        id: "u1",
        code: "3.1",
        iconKey: "microscope",
        name: {
          zh: "医药全价值链场景覆盖深度",
          en: "Biopharma Value-Chain Scenario Depth",
        },
        levels: [
          {
            zh: "仅限个人通用办公辅助（翻译润色、邮件起草、会议纪要总结）",
            en: "Generic personal productivity only (translation, email drafting, meeting summaries)",
          },
          {
            zh: "局部边缘单点 PoC（文献摘要速读、FAQ 问答机器人、医药代表话术对练）",
            en: "Isolated non-core PoCs (literature summarization, internal FAQ bots, basic sales role-play)",
          },
          {
            zh: "非 GxP 高频业务场景标准化推广（医学情报检索、学术推广材料合规初审、竞争情报监控）",
            en: "Standardized non-GxP high-frequency workflows (medical info search, promotional MLR pre-check, CI monitoring)",
          },
          {
            zh: "切入核心研发与受监管 GxP 辅助（靶点尽调、受试者入组匹配、PV 个例安全处理、CSR/eCTD 撰写、CMC 偏差分析）",
            en: "Core R&D and GxP-adjacent workflows (target due diligence, trial matching, PV case intake, CSR/eCTD authoring, CMC deviation root-cause)",
          },
          {
            zh: "端到端 AI-Native 范式重构（DMTA 分子生成优化闭环、RBQM 临床风险智能体、实时放行 RTRT 与精准合规学术运营）",
            en: "End-to-end AI-Native value creation (autonomous DMTA lead optimization, agentic RBQM trial ops, RTRT release & precision medical engagement)",
          },
        ],
        l5Spotlight: {
          zh: "L5 前沿标杆：从“给旧流程提速 15%”跃升为重构药物发现、临床试验执行与医学商业化的底层作业方式。",
          en: "L5 Frontier Benchmark: Shifts from incremental task speedup to re-architecting discovery, clinical trials, and commercialization.",
        },
      },
      {
        id: "u2",
        code: "3.2",
        iconKey: "users",
        name: {
          zh: "工作流嵌入与人机角色重构",
          en: "Workflow Embedding & Human-Agent Teaming",
        },
        levels: [
          {
            zh: "完全外挂形态，靠人工在聊天网页与业务软件间来回复制粘贴",
            en: "Completely bolted-on; humans manually copy-paste between browser chat tabs and work software",
          },
          {
            zh: "独立试用门户，与日常业务系统及部门标准 SOP 脱节",
            en: "Standalone internal web app disconnected from daily transactional systems and official SOPs",
          },
          {
            zh: "与企业单点登录（SSO）及协同办公套件深度打通，降低切换摩擦",
            en: "Integrated with enterprise SSO and collaboration suites (IM/Docs/Mail), reducing context switching",
          },
          {
            zh: "直接内嵌核心业务界面与新版 SOP，成为标准作业必经节点（嵌入式智能副手模式）",
            en: "Embedded directly inside core line-of-business UIs and official SOPs as a standard workflow assistant step",
          },
          {
            zh: "前沿药企「人类定方向、智能体跑流程」模式：数字员工小队端到端执行，专家聚焦方案审定与高风险签核",
            en: 'Frontier "Human-Led, Agent-Operated" model: agent squads execute end-to-end workflows while scientists/clinicians direct & sign off',
          },
        ],
        l5Spotlight: {
          zh: "L5 前沿参考：科研、临床与医学专家从重复文书操作转向编排多支受控智能体小队并负责关键决策签核。",
          en: "L5 Reference: Scientists, clinical PMs, and medical leads direct specialized agent squads and own final sign-offs.",
        },
      },
      {
        id: "u3",
        code: "3.3",
        iconKey: "trendingUp",
        name: {
          zh: "ROI 度量与管线经济学闭环",
          en: "ROI Telemetry & Pipeline Economics",
        },
        levels: [
          {
            zh: "无任何量化度量机制，处于盲目投入或观望状态",
            en: "No value measurement or baseline tracking whatsoever",
          },
          {
            zh: "仅凭定性口碑或主观满意度问卷，缺乏上线前后基线对照",
            en: "Anecdotal user feedback or satisfaction surveys only; no pre/post quantitative baseline",
          },
          {
            zh: "常态化追踪月活率、输出采纳率与单任务工时节省等运营指标",
            en: "Systematic tracking of active adoption, output acceptance rate, and hours saved per task",
          },
          {
            zh: "直接绑定业务硬 KPI（受试者入组周期缩短、PV 审阅时效、IND/NDA 递交提速、偏差关闭周期）",
            en: "Tied directly to operational KPIs (faster patient enrollment, PV case turnaround, IND/NDA submission velocity, CAPA cycle time)",
          },
          {
            zh: "战略级管线经济学归因：量化对 PCC 达成周期、临床转化成功率、单分子研发成本与资产净现值（eNPV）的贡献",
            en: "Strategic pipeline economics attribution: quantifying impact on time-to-PCC, clinical PoS, cost-per-molecule, and portfolio eNPV",
          },
        ],
        l5Spotlight: {
          zh: "L5 前沿标杆：AI 投资回报直接体现为管线推进速度（Time-to-Clinic / Time-to-Market）与资产组合净现值跃升。",
          en: "L5 Frontier Benchmark: AI ROI measured directly in months shaved off clinical timelines and portfolio eNPV lift.",
        },
      },
    ],
  },
  {
    id: "gov",
    num: "04",
    iconKey: "shield",
    name: {
      zh: "合规、质量与前沿组织治理",
      en: "GxP Compliance, CSA & Frontier Governance",
    },
    shortName: {
      zh: "合规治理",
      en: "GxP & Org Model",
    },
    subtitle: {
      zh: "中枢治理 + 前线混编小队 · CSA / 审计追踪 · 复合人才梯队",
      en: "Central CoE + Embedded Pods · CSA / Audit Trail · Bio-AI Talent",
    },
    indicators: [
      {
        id: "g1",
        code: "4.1",
        iconKey: "building",
        name: {
          zh: "组织机制与前沿运营模型（Operating Model）",
          en: "Governance Structure & Frontier Operating Model",
        },
        levels: [
          {
            zh: "无明确牵头组织，无正式 AI 管理制度与资产台账",
            en: "No designated owner, formal AI policy, or enterprise inventory",
          },
          {
            zh: "仅由 IT 或单一业务团队自发推动，QA、注册法规与法务未前置介入",
            en: "Driven piecemeal by IT or a single business team without early QA, Regulatory, or Legal partnership",
          },
          {
            zh: "成立 IT + QA + 法务合规 + 业务联合治理委员会，发布红线规范与分级通道",
            en: "Cross-functional AI Governance Council (IT + QA + Legal + Business) with clear redlines and risk tiers",
          },
          {
            zh: "建立全生命周期 AI/Agent 资产注册台账、上线审批闸口与明确 RACI 责任矩阵",
            en: "Full lifecycle AI/Agent registry, stage-gate release approvals, and accountable RACI ownership matrix",
          },
          {
            zh: "前沿药企双轨运营模型：中央 AI 平台与治理中枢（CoE）+ 嵌入各业务线的敏捷前线部署团队（FDE），全面融入企业 QMS",
            en: "Frontier dual-track operating model: central AI Platform/Governance CoE + embedded Forward-Deployed Engineer (FDE) pods integrated into QMS",
          },
        ],
        l5Spotlight: {
          zh: "L5 前沿标杆：中央管底座与合规护栏，前线混编小队（业务专家+AI 工程师+QA 代表）按周快速交付闭环。",
          en: "L5 Frontier Benchmark: Hub-and-spoke CoE platform paired with embedded FDE pods co-creating validated workflows weekly.",
        },
      },
      {
        id: "g2",
        code: "4.2",
        iconKey: "scale",
        name: {
          zh: "GxP 药监合规与计算机软件保证（CSA）",
          en: "GxP Regulatory Compliance & Continuous CSA",
        },
        levels: [
          {
            zh: "缺乏药监 AI 合规意识，存在未验证输出直接流入受监管记录的隐患",
            en: "Little GxP AI awareness; risk of unvalidated AI outputs entering regulated records",
          },
          {
            zh: "因担心风险“一刀切”禁止触碰任何 GxP 相关环节，或私下试水却无验证依据",
            en: "Blanket ban on anything near GxP out of fear, or informal trials lacking validation documentation",
          },
          {
            zh: "建立清晰的 GxP / 非 GxP 预期用途（Intended Use）分级标准与强制人工签核（HITL）规范",
            en: "Clear GxP vs. non-GxP Intended Use risk tiering and mandatory Human-in-the-Loop (HITL) review SOPs",
          },
          {
            zh: "落地基于风险的 CSA/CSV 验证框架、符合 21 CFR Part 11 / Annex 11 的审计追踪（Audit Trail）与模型变更控制",
            en: "Risk-based CSA/CSV validation, 21 CFR Part 11 / EU Annex 11 compliant Audit Trails, and model change-control SOPs",
          },
          {
            zh: "自动化持续合规（Continuous Compliance）：每次智能体推理自动留存溯源证据包，随时就绪响应 FDA/EMA/NMPA 核查",
            en: "Automated Continuous Compliance generating immutable provenance & explainability dossiers ready for FDA/EMA/NMPA inspection",
          },
        ],
        l5Spotlight: {
          zh: "L5 前沿标杆：将 FDA/EMA/NMPA 人工智能监管原则转化为自动化验证流水线，合规从“刹车片”变为“护城河”。",
          en: "L5 Frontier Benchmark: Automated CSA validation & inspection-ready provenance turn regulatory rigor into speed.",
        },
      },
      {
        id: "g3",
        code: "4.3",
        iconKey: "graduationCap",
        name: {
          zh: "组织赋能、复合人才密度与人机配比治理",
          en: "Enablement, Bio-AI Talent Density & Workforce Transformation",
        },
        levels: [
          {
            zh: "员工全凭个人兴趣摸索，使用能力两极分化且缺乏安全意识",
            en: "Employees self-learn sporadically; wide skill polarization and low compliance awareness",
          },
          {
            zh: "仅办过零散科普讲座，停留在少数技术发烧友尝鲜阶段",
            en: "Occasional awareness webinars; regular adoption limited to a handful of tech enthusiasts",
          },
          {
            zh: "以好用官方工具替代影子 AI，完成全员必修的数据红线与基础实操认证",
            en: "High-UX official tools replace shadow AI, backed by mandatory company-wide redline & prompt literacy certification",
          },
          {
            zh: "按岗位（早研/临床/医学/PV/注册/CMC/商业化）定制SOP 工作流并建立业务“AI 领航员”网络",
            en: "Role-specific SOP playbooks across R&D, Clinical, Medical, PV, CMC & Commercial with embedded AI Champions",
          },
          {
            zh: "重塑前沿药企人才结构：建立“生信/药学 + AI”双栖梯队，将人机协同杠杆率与智能体资产沉淀纳入组织绩效体系",
            en: "Frontier talent paradigm: bilingual Bio+AI career tracks and KPI incentives tied to human-agent leverage & reusable agent assets",
          },
        ],
        l5Spotlight: {
          zh: "L5 前沿标杆：组织从考核“人工堆工时”转向奖励“构建高质量受控智能体工作流与科学突破产出”。",
          en: "L5 Frontier Benchmark: Performance culture rewards building governed reusable agent workflows over manual headcount hours.",
        },
      },
    ],
  },
];
const governanceQuestions = [
  {
    id: "r1",
    code: "R1",
    title: {
      zh: "1. 全局台账可见性",
      en: "1. Enterprise AI & Agent Inventory",
    },
    question: {
      zh: "管理层和 IT 目前是否能拿出一份完整的“内部在用 AI 工具、模型、智能体与 PoC 项目台账”？",
      en: "Can leadership and IT produce a complete, up-to-date inventory of all internal AI tools, models, agents, and PoC projects?",
    },
    riskTip: {
      zh: "缺乏全局 AI 资产台账，影子 AI 风险敞口与跨部门重复采购难以收敛",
      en: "Without a central AI/Agent inventory, shadow AI exposure and duplicate departmental procurement remain uncontrolled",
    },
  },
  {
    id: "r2",
    code: "R2",
    title: {
      zh: "2. 官方合规替代入口",
      en: "2. Frictionless Approved Alternative",
    },
    question: {
      zh: "员工是否拥有一个响应体验不输公网、且经过公司零留存安全认证的官方日常 AI 助手入口？",
      en: "Do employees have an approved, zero-data-retention enterprise AI workspace whose UX and speed rival public consumer tools?",
    },
    riskTip: {
      zh: "缺少好用的官方替代入口，“只堵不疏”必然导致员工私下回流公网工具",
      en: "Blocking public tools without providing a fast, high-UX official alternative inevitably pushes staff back to shadow AI",
    },
  },
  {
    id: "r3",
    code: "R3",
    title: {
      zh: "3. 敏感数据红线与 DLP 拦截",
      en: "3. Molecular IP / PHI Redlines & DLP",
    },
    question: {
      zh: "员工是否清楚哪些数据（未公开分子结构、临床受试者 PHI、未披露注册策略）严禁外传，且有系统级拦截/脱敏？",
      en: "Are staff trained on strict no-upload redlines (unpublished structures, clinical PHI, regulatory filings) backed by technical DLP interception?",
    },
    riskTip: {
      zh: "未建立清晰的红线认知与 DLP 技术护栏，存在核心化合物专利新颖性丧失或隐私违规风险",
      en: "Lack of technical DLP guardrails risks novelty loss on unpublished molecules or severe clinical PHI regulatory breaches",
    },
  },
  {
    id: "r4",
    code: "R4",
    title: {
      zh: "4. QA 与法务分级快速通道",
      en: "4. Risk-Tiered QA & Legal Fast-Track",
    },
    question: {
      zh: "质量保证（QA）与法务合规是否已制定“低/中/高风险（非 GxP vs GxP）分级标准”，而非一刀切重型审批？",
      en: "Have QA and Legal established risk-tiered governance (fast-track for low-risk non-GxP vs. rigor for GxP) rather than one-size-fits-all gating?",
    },
    riskTip: {
      zh: "缺少风险分级闸口，极易陷入“要么放任裸奔、要么所有创新全卡死”的二元困局",
      en: "Without risk-tiered lanes, organizations oscillate between ungoverned risk and paralyzing bureaucracy that kills innovation",
    },
  },
  {
    id: "r5",
    code: "R5",
    title: {
      zh: "5. 基线度量与跨团队复用闭环",
      en: "5. Quantified Baseline & Scale-Up Loop",
    },
    question: {
      zh: "过去半年启动的 AI 项目中，是否至少有 1 个完整记录了上线前后效率/质量基线并实现跨团队推广？",
      en: "Has at least one AI initiative in the past 6 months documented pre/post efficiency or quality baselines and scaled across teams?",
    },
    riskTip: {
      zh: "尚未跑通“基线测算—价值验证—规模复用”闭环，极易陷入“PoC 试点坟场”",
      en: 'Without pre/post baseline proof and cross-team reuse, initiatives stall in perpetual "PoC purgatory"',
    },
  },
  {
    id: "r6",
    code: "R6",
    title: {
      zh: "6. 模型版本冻结与人工复核留痕",
      en: "6. Model Version Control & HITL Provenance",
    },
    question: {
      zh: "进入业务流的 AI 工具若底层模型升级或提示词变更，是否有影响评估机制并完整保留人工审阅签核记录？",
      en: "When underlying models or prompts change in production workflows, is impact evaluated beforehand with auditable human sign-off records?",
    },
    riskTip: {
      zh: "缺少模型变更影响评估与人工复核留痕（Audit Trail），无法满足 GxP 计算机软件保证（CSA）追溯要求",
      en: "Missing model change impact assessment and HITL audit trails fails GxP Computer Software Assurance (CSA) scrutiny",
    },
  },
];

export { dimensions, governanceQuestions };
