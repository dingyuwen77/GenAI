/** 演进阶段和架构层的双语内容。 */
const evolutionPhases = [
  {
    phase: 1,
    stageRange: "L1 → L3",
    minLevel: 1,
    maxLevel: 3,
    title: {
      zh: "第一阶段：人类配受控助手（Human with Assistant）",
      en: "Phase 1: Human with Governed Assistant",
    },
    humanRole: {
      zh: "专业人员主导全部业务判断与操作，AI 作为安全边界内的检索、摘要与初稿辅助工具",
      en: "Specialists perform every workflow step; AI assists with bounded retrieval, summarization, and first drafts",
    },
    agentRole: {
      zh: "企业统一 AI 门户 + 部门级受控 RAG 知识助手（替代公网影子 AI）",
      en: "Unified enterprise AI portal + governed departmental RAG assistants replacing shadow AI",
    },
    pharmaScenario: {
      zh: "医学文献速读、SOP 规章检索问答、学术材料合规初筛、多语种科研翻译",
      en: "Medical literature Q&A, SOP lookup, promotional review pre-screening, multilingual scientific drafting",
    },
    operatingMechanism: {
      zh: "打通 IT + QA + 法务联合治理闸口，上线零留存模型网关与红/黄/绿数据分级护栏",
      en: "Establish IT+QA+Legal risk-tiered gates, zero-retention AI Gateway, and Red/Amber/Green DLP policies",
    },
  },
  {
    phase: 2,
    stageRange: "L4",
    minLevel: 4,
    maxLevel: 4,
    title: {
      zh: "第二阶段：人机编队嵌入核心流（Human-Agent Teams）",
      en: "Phase 2: Human-Agent Teams in Core Workflows",
    },
    humanRole: {
      zh: "科学家/医学/临床专家委派多步子任务，在受控质量闸口执行专业复核与人工签核",
      en: "Scientists, clinicians, and QA specialists delegate multi-step tasks and review/sign off at control gates",
    },
    agentRole: {
      zh: "嵌入 ELN / LIMS / EDC / RIM / QMS 的领域智能体，基于语义本体跨系统调取上下文与组装证据包",
      en: "Domain agents embedded inside ELN/LIMS/EDC/RIM/QMS reasoning over enterprise ontology and assembling evidence packs",
    },
    pharmaScenario: {
      zh: "靶点竞争情报尽调、临床受试者入组匹配、PV 个例安全叙事起草、CSR/eCTD 模块辅助编写、CMC 偏差根因分析",
      en: "Target due diligence, clinical trial matching, PV safety narratives, CSR/eCTD authoring, CMC deviation root-cause analysis",
    },
    operatingMechanism: {
      zh: "落地基于风险的 CSA 验证框架、电子签名与审计追踪（Audit Trail）、模型版本冻结与前线敏捷共创小队",
      en: "Operationalize risk-based CSA validation, compliant audit trails, model version pinning, and cross-functional delivery pods",
    },
  },
  {
    phase: 3,
    stageRange: "L5",
    minLevel: 5,
    maxLevel: 5,
    title: {
      zh: "第三阶段：前沿药企「人类定方向、智能体跑流程」（AI-Native Organization）",
      en: "Phase 3: Human-Led, Agent-Operated Frontier Organization",
    },
    humanRole: {
      zh: "人类专家作为“智能体小队指挥官”，设定科学假设、风险边界与关键权衡，承担最终合规与科学责任",
      en: "Specialists direct agent squads by setting scientific hypotheses, risk thresholds, and final accountable sign-offs",
    },
    agentRole: {
      zh: "具备独立受控身份的多智能体协同网络（Multi-Agent Mesh），端到端执行跨系统研究、监控与仿真闭环",
      en: "Identity-governed Multi-Agent Mesh executing cross-system DMTA loops, trial risk surveillance, and process simulations",
    },
    pharmaScenario: {
      zh: "AI 分子设计—自动化湿实验回流飞轮（DMTA）、多中心临床质量风险智能预警（RBQM）、药品连续制造实时放行辅助（RTRT）",
      en: "Closed-loop DMTA molecular design + robotic lab feedback, agentic RBQM trial surveillance, continuous RTRT release support",
    },
    operatingMechanism: {
      zh: "中央平台治理中枢（CoE）+ 业务线嵌入式混编交付机制 + 融入企业质量管理体系（QMS）的持续自动化合规验证",
      en: "Central platform/governance CoE + embedded business delivery pods + Continuous CSA provenance integrated into QMS",
    },
  },
];
const architectureLayers = [
  {
    layerNo: "L1",
    id: "surface",
    linkedDimension: "usecase",
    name: {
      zh: "交互入口与角色化工作台层",
      en: "Experience & Role-Based Work Surface",
    },
    capabilityFocus: {
      zh: "统一企业办公与科研入口，消除浏览器与业务软件之间的手工复制粘贴割裂",
      en: "Unify scientific and operational work surfaces to eliminate swivel-chair copy-pasting",
    },
    neutralComponents: [
      {
        zh: "企业统一安全 AI 助手门户",
        en: "Unified Governed Enterprise AI Portal",
      },
      {
        zh: "协同办公套件内嵌智能助手",
        en: "Embedded Collaboration & Document Assistant",
      },
      {
        zh: "ELN / EDC / RIM / QMS 业务系统内嵌工作流侧栏",
        en: "In-App Workflow Sidebars (ELN / EDC / RIM / QMS)",
      },
    ],
    frontierMilestone: {
      zh: "从外挂对话窗口演进为“智能体任务编排台 + 人工复核签核工作台”",
      en: "Evolves from standalone chat tabs into an Agent Command Center & HITL Sign-Off Inbox",
    },
  },
  {
    layerNo: "L2",
    id: "orchestration",
    linkedDimension: "usecase",
    name: {
      zh: "多智能体编排与人机协同工作流层",
      en: "Multi-Agent Orchestration & HITL Workflows",
    },
    capabilityFocus: {
      zh: "编排规划、检索、核验与起草智能体协同，并在受控风险节点强制挂起等待人工审批",
      en: "Coordinate planner, retriever, verifier, and drafter agents with deterministic HITL approval checkpoints",
    },
    neutralComponents: [
      {
        zh: "低代码业务智能体配置工作台",
        en: "Low-Code Business Workflow Agent Builder",
      },
      {
        zh: "专业代码多智能体编排运行时",
        en: "Pro-Code Multi-Agent Orchestration Runtime",
      },
      {
        zh: "标准化工具连接协议与人工在环（HITL）审批状态机",
        en: "Standardized Tool Connectors & HITL State Checkpoints",
      },
    ],
    frontierMilestone: {
      zh: "支撑长周期异步文献/实验调研、多方案仿真比选与跨职能协同审阅",
      en: "Supports asynchronous R&D investigations, scenario simulations, and cross-functional review loops",
    },
  },
  {
    layerNo: "L3",
    id: "models",
    linkedDimension: "tech",
    name: {
      zh: "统一模型网关与科学基础模型层",
      en: "Model Gateway, Reasoning & Bio-Foundation Models",
    },
    capabilityFocus: {
      zh: "统一路由通用推理模型与生命科学垂直模型，实现配额分摊、容灾切换与生产版本冻结",
      en: "Route general reasoning LLMs and life-sciences models through a unified policy, quota, and version-pinned gateway",
    },
    neutralComponents: [
      {
        zh: "企业级多模型路由与语义网关（AI Gateway）",
        en: "Enterprise Multi-Model AI Gateway",
      },
      {
        zh: "复杂科学推理与多模态文档解析大模型",
        en: "Deep Scientific Reasoning & Multimodal Models",
      },
      {
        zh: "蛋白质结构、小分子生成与多组学垂直科学模型库",
        en: "Protein, Molecular & Multi-Omics Bio-Foundation Models",
      },
    ],
    frontierMilestone: {
      zh: "通用推理模型负责假设拆解与文献接地，垂直科学模型负责结构预测与分子性质计算",
      en: "Pairs reasoning models for hypothesis planning with specialized bio-models for structure/ADMET prediction",
    },
  },
  {
    layerNo: "L4",
    id: "data_ontology",
    linkedDimension: "data",
    name: {
      zh: "科学数据湖仓与生命科学语义本体层",
      en: "Scientific Lakehouse & Semantic Ontology",
    },
    capabilityFocus: {
      zh: "打通干湿实验、临床与商业数据孤岛，构建符合 FAIR / CDISC / FHIR 标准的语义知识图谱",
      en: "Unify wet-lab, clinical, and commercial data under FAIR/CDISC/FHIR standards and an agent-ready semantic ontology",
    },
    neutralComponents: [
      {
        zh: "多模态科学数据湖仓（含阴性实验数据自动回流）",
        en: "Multimodal Scientific Lakehouse (incl. Negative Assay Capture)",
      },
      {
        zh: "生命科学业务语义本体（Enterprise Ontology）与知识图谱",
        en: "Life-Sciences Semantic Ontology & Knowledge Graph",
      },
      {
        zh: "权限感知的向量+图谱混合检索接地引擎",
        en: "Permission-Aware Hybrid Vector + Graph Grounding Engine",
      },
    ],
    frontierMilestone: {
      zh: "消除跨系统字段歧义，围绕“靶点—分子—试验—批次—不良事件”实现一致可解释推理",
      en: "Provides zero-ambiguity entity grounding across Target, Compound, Trial, Batch, and Safety domains",
    },
  },
  {
    layerNo: "L5",
    id: "trust_gxp",
    linkedDimension: "gov",
    name: {
      zh: "身份治理、敏感数据防泄密与 GxP 合规护栏层",
      en: "Agent Identity, Data DLP & GxP / CSA Guardrails",
    },
    capabilityFocus: {
      zh: "保护未公开分子知识产权与受试者隐私（PHI），管控智能体独立身份并生成可核查证据链",
      en: "Protect molecular IP and PHI, govern agent identities, and produce compliant audit trails",
    },
    neutralComponents: [
      {
        zh: "智能体独立身份管理（Agent IAM）与最小权限继承",
        en: "Dedicated Agent IAM & Source-System RBAC Inheritance",
      },
      {
        zh: "红/黄/绿数据分级标签、PII/PHI 自动脱敏与防泄密拦截（DLP）",
        en: "Automated Data Sensitivity Labeling, PHI Redaction & DLP",
      },
      {
        zh: "基于风险的计算机软件保证（CSA）与不可篡改审计追踪库",
        en: "Risk-Based CSA Validation & Immutable Audit Trail Logs",
      },
    ],
    frontierMilestone: {
      zh: "每次输入、检索证据来源、模型版本号与人工签核自动封存为可追溯质量记录",
      en: "Every prompt, grounded citation, model version, and human sign-off is sealed into an auditable quality record",
    },
  },
  {
    layerNo: "L6",
    id: "infra_ops",
    linkedDimension: "tech",
    name: {
      zh: "专有算力底座、科学高性能计算与可观测运维层",
      en: "Private Compute, Bio-HPC & LLMOps / AgentOps",
    },
    capabilityFocus: {
      zh: "支撑生信与分子模拟弹性算力，并对智能体准确率、幻觉漂移与资源消耗进行持续评测监控",
      en: "Deliver elastic GPU/HPC compute for bioinformatics while continuously monitoring quality, drift, and cost",
    },
    neutralComponents: [
      {
        zh: "专有隔离网络与跨法域数据驻留合规算力环境",
        en: "Private Isolated Network & Geo-Compliant Compute Environment",
      },
      {
        zh: "生物信息学与分子动力学弹性高性能计算集群（Bio-HPC）",
        en: "Elastic Bio-HPC & Scientific GPU Compute Clusters",
      },
      {
        zh: "黄金评测集回归测试、幻觉/漂移监控告警与成本治理看板",
        en: "Automated Golden-Set Evals, Drift Telemetry & FinOps",
      },
    ],
    frontierMilestone: {
      zh: "科研高峰期按需弹性扩缩算力，模型或提示词退化在进入受控业务流前自动拦截预警",
      en: "Scales scientific compute on demand while catching model/prompt regressions before regulated use",
    },
  },
];

export { evolutionPhases, architectureLayers };
