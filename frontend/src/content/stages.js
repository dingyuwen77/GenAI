/** 成熟度阶段的分数区间、样式和双语释义。 */
const maturityStages = [
  {
    level: 1,
    min: 12,
    max: 20,
    color: "#dc2626",
    badgeClass: "lvl-1",
    name: {
      zh: "L1 影子 AI 自发期",
      en: "L1 Ad-Hoc Shadow AI",
    },
    shortLabel: {
      zh: "L1 影子期",
      en: "L1 Shadow",
    },
    operatingParadigm: {
      zh: "公网零散自发使用 · 无治理护栏",
      en: "Ungoverned Individual Public Chat",
    },
    mission: {
      zh: "立刻止血疏导：30 天内上线零数据留存的官方通用 AI 入口，划定核心分子结构与受试者 PHI 红线，先“合规收编”再谋深化。",
      en: "Immediate containment: launch a zero-data-retention official AI portal within 30 days and enforce molecular IP / PHI redlines.",
    },
  },
  {
    level: 2,
    min: 21,
    max: 32,
    color: "#d97706",
    badgeClass: "lvl-2",
    name: {
      zh: "L2 单点场景试点期",
      en: "L2 Opportunistic Pilots",
    },
    shortLabel: {
      zh: "L2 试点期",
      en: "L2 Pilots",
    },
    operatingParadigm: {
      zh: "局部 PoC 探索 · 尚未打通底座与治理",
      en: "Isolated Departmental PoCs",
    },
    mission: {
      zh: "跨越试点死亡谷：收敛分散 PoC，按“高频痛点 + 非 GxP 先行 + 数据可得”锁定 1–2 个标杆场景，建立前后量化基线并筹建联合治理闸口。",
      en: "Escape PoC purgatory: consolidate scattered pilots into 1–2 high-frequency non-GxP lighthouse workflows with measured baselines.",
    },
  },
  {
    level: 3,
    min: 33,
    max: 44,
    color: "#2563eb",
    badgeClass: "lvl-3",
    name: {
      zh: "L3 平台收编与治理分水岭",
      en: "L3 Governed Platform Watershed",
    },
    shortLabel: {
      zh: "L3 治理期",
      en: "L3 Governed",
    },
    operatingParadigm: {
      zh: "Phase 1 人类配助手 · 统一网关与分级合规",
      en: "Phase 1: Human with Governed Assistant",
    },
    mission: {
      zh: "夯实规模化底座：打通 IT+QA+法务风险分级快速通道，统一企业 AI Gateway 与跨部门知识底座，启动核心实验/临床数据标准化治理。",
      en: "Cross the governance watershed: operationalize risk-tiered QA/Legal lanes, unify AI Gateway, and build clean FAIR knowledge pipelines.",
    },
  },
  {
    level: 4,
    min: 45,
    max: 54,
    color: "#0d9488",
    badgeClass: "lvl-4",
    name: {
      zh: "L4 核心流程规模嵌入期",
      en: "L4 Embedded Core & GxP Scale",
    },
    shortLabel: {
      zh: "L4 嵌入期",
      en: "L4 Embedded",
    },
    operatingParadigm: {
      zh: "Phase 2 人机团队协同 · 嵌入 SOP 与受控 GxP",
      en: "Phase 2: Human-Agent Teams in Core SOPs",
    },
    mission: {
      zh: "攻坚医药深水区：基于 CSA 框架推进临床入组、PV 安全、CSR/eCTD 与 CMC 核心流嵌入，建立业务语义本体（Ontology）并挂钩管线硬 KPI。",
      en: "Scale into regulated core: embed CSA-validated agents into Clinical, PV, Regulatory & CMC SOPs backed by semantic ontology and hard KPIs.",
    },
  },
  {
    level: 5,
    min: 55,
    max: 60,
    color: "#059669",
    badgeClass: "lvl-5",
    name: {
      zh: "L5 前沿药企 AI-Native 重构期",
      en: "L5 AI-Native Frontier Pharma",
    },
    shortLabel: {
      zh: "L5 原生期",
      en: "L5 Frontier",
    },
    operatingParadigm: {
      zh: "Phase 3 人类定方向、智能体跑流程（Frontier Firm）",
      en: "Phase 3: Human-Led, Agent-Operated Frontier Pharma",
    },
    mission: {
      zh: "构筑代际竞争壁垒：运转“干湿实验闭环飞轮”与跨系统多智能体网络，落地 CoE + 嵌入式 FDE 双轨运营模型与持续自动化药监合规。",
      en: "Sustain frontier advantage: run wet-dry lab data flywheels, autonomous multi-agent meshes, CoE+FDE pods, and continuous inspection readiness.",
    },
  },
];

export { maturityStages };
