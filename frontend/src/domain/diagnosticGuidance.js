import { localize } from "../content/translations.js";

/** 按维度分数、治理红线及部门条件组合诊断警示与建议。 */
function getImbalanceAlerts(input) {
  const { byId, maxAvg, minAvg, spread, weakestDims, profileId, lang } = input;
  const tech = byId.tech.avg;
  const data = byId.data.avg;
  const useCases = byId.usecase.avg;
  const governance = byId.gov.avg;
  const alerts = [];
  if (
    ((tech >= 3 || useCases >= 3) &&
      governance <= 2.3 &&
      alerts.push({
        id: "tech_ahead_gov_lag",
        severity: "danger",
        title:
          lang === "zh"
            ? "高危画像：「技术超前、治理滞后」型"
            : 'High Risk: "Tech/Use-Case Ahead, Governance Lagging"',
        desc:
          lang === "zh"
            ? `当前技术（${tech.toFixed(1)}）或业务场景（${useCases.toFixed(1)}）已达 3.0+，但合规治理仅 ${governance.toFixed(1)} 分。一旦智能体触及临床、PV 或注册核心流，极易被 QA/法务一票否决或引发药监合规与泄密返工。`
            : `Tech (${tech.toFixed(1)}) or Use Cases (${useCases.toFixed(1)}) exceed 3.0 while Governance lags at ${governance.toFixed(1)}. Scaling into Clinical, PV, or Regulatory flows risks immediate QA veto or compliance exposure.`,
      }),
    governance >= 3 &&
      (tech <= 2.3 || useCases <= 2.3) &&
      alerts.push({
        id: "strict_gov_weak_biz",
        severity: "warning",
        title:
          lang === "zh"
            ? "保守失衡：「制度严密、业务躺平」型"
            : 'Adoption Stall: "Strict Governance, Low Business Adoption"',
        desc:
          lang === "zh"
            ? `当前合规治理达 ${governance.toFixed(1)} 分，但技术底座（${tech.toFixed(1)}）或场景渗透（${useCases.toFixed(1)}）滞后。缺少低风险白名单快速通道与好用的官方工作台，极易导致员工“表面合规、私下回流影子 AI”。`
            : `Governance reaches ${governance.toFixed(1)}, while Tech (${tech.toFixed(1)}) or Use Cases (${useCases.toFixed(1)}) trail behind. Overly heavy approvals without a frictionless official portal drive staff back to shadow AI.`,
      }),
    tech >= 3 &&
      data <= 2.3 &&
      alerts.push({
        id: "strong_model_weak_data",
        severity: "warning",
        title:
          lang === "zh"
            ? "典型卡点：「模型很强、数据瘫痪」型"
            : 'Grounding Bottleneck: "Strong Models, Siloed Messy Data"',
        desc:
          lang === "zh"
            ? `当前技术平台达 ${tech.toFixed(1)} 分，但科学数据与本体基础仅 ${data.toFixed(1)} 分。缺乏 FAIR 标准化与语义本体（Ontology），智能体跨系统问答易出现幻觉或答非所问，试用两周即流失。`
            : `Tech reaches ${tech.toFixed(1)} while Scientific Data & Ontology sits at ${data.toFixed(1)}. Without FAIR pipelines and semantic ontology, agents hallucinate on complex scientific tables and lose user trust.`,
      }),
    profileId === "biotech" &&
      data < 3 &&
      useCases >= 3 &&
      alerts.push({
        id: "biotech_flywheel_gap",
        severity: "warning",
        title:
          lang === "zh"
            ? "Biotech 专项预警：干湿实验数据飞轮尚未闭环"
            : "Biotech Watchout: Wet-Dry Lab Data Flywheel Broken",
        desc:
          lang === "zh"
            ? `作为创新药企，当前场景探索（${useCases.toFixed(1)}）快于实验数据底座（${data.toFixed(1)}）。若 ELN/LIMS 及阴性实验记录未能结构化回流，难以沉淀差异化的分子设计壁垒。`
            : `For an innovative Biotech, scenario adoption (${useCases.toFixed(1)}) outpaces data capture (${data.toFixed(1)}). Structured ELN/LIMS & negative assay feedback is critical to build proprietary IP.`,
      }),
    profileId === "cxo" &&
      tech < 3.3 &&
      useCases >= 3 &&
      alerts.push({
        id: "cxo_isolation_gap",
        severity: "danger",
        title:
          lang === "zh"
            ? "CXO 专项高危：多申办方权限隔离底座落后于业务推广"
            : "CXO Critical Risk: Multi-Sponsor Isolation Trails Rollout",
        desc:
          lang === "zh"
            ? `CXO 业务场景已推进至 ${useCases.toFixed(1)} 分，但技术与权限隔离（${tech.toFixed(1)}）尚未全面达到细粒度 RBAC 继承标准，存在不同 Sponsor 项目上下文交叉污染风险。`
            : `CXO workflow adoption (${useCases.toFixed(1)}) outpaces technical RBAC isolation (${tech.toFixed(1)}), risking cross-sponsor context leakage during client audits.`,
      }),
    alerts.length === 0)
  )
    if (spread >= 1.3) {
      const weakestNames = weakestDims
        .map((dimension) => `${dimension.name} (${dimension.avg.toFixed(1)})`)
        .join(lang === "zh" ? "、" : ", ");
      alerts.push({
        id: "cap_effect",
        severity: "warning",
        title:
          lang === "zh"
            ? "木桶效应预警：存在显著“短板封顶”"
            : "Bottleneck Cap: High Dimensional Variance",
        desc:
          lang === "zh"
            ? `最高维（${maxAvg.toFixed(1)}）与最低维（${minAvg.toFixed(1)}）极差达 ${spread.toFixed(1)} 分。在生命科学强监管场景下，企业真实可规模化水平将被 ${weakestNames} 锁死。`
            : `Spread between strongest (${maxAvg.toFixed(1)}) and weakest (${minAvg.toFixed(1)}) dimensions is ${spread.toFixed(1)}. Regulated biopharma scale-up will be bottlenecked by ${weakestNames}.`,
      });
    } else
      alerts.push({
        id: "balanced",
        severity: "success",
        title:
          lang === "zh"
            ? "结构协同健康：四维演进节奏均衡"
            : "Balanced Progression: Healthy 4D Alignment",
        desc:
          lang === "zh"
            ? `四维极差仅 ${spread.toFixed(1)} 分（< 1.3），技术、数据、场景与合规底座协同演进，具备向下一阶段 Frontier 范式稳步跃迁的结构基础。`
            : `Dimensional spread is only ${spread.toFixed(1)} (< 1.3), indicating balanced synergy across architecture, data ontology, workflows, and GxP governance.`,
      });
  return alerts;
}
function getDepartmentAlerts(summaries, lang) {
  const alerts = [];
  if (summaries.length < 2) return alerts;
  const scores = summaries.map((department) => department.weightedScore60);
  const highestScore = Math.max(...scores);
  const lowestScore = Math.min(...scores);
  const highestDepartment = summaries.find(
    (department) => department.weightedScore60 === highestScore,
  );
  const lowestDepartment = summaries.find(
    (department) => department.weightedScore60 === lowestScore,
  );
  highestScore - lowestScore >= 10 &&
    highestDepartment &&
    lowestDepartment &&
    alerts.push({
      id: "dept_gap_spread",
      severity: "warning",
      title:
        lang === "zh"
          ? `跨部门演进断层：领先部门与滞后部门相差 ${(highestScore - lowestScore).toFixed(1)} 分`
          : `Cross-Functional Pace Gap: ${(highestScore - lowestScore).toFixed(1)}-pt Spread Across Units`,
      desc:
        lang === "zh"
          ? `「${highestDepartment.name}」（${highestDepartment.weightedScore60}分）显著快于「${lowestDepartment.name}」（${lowestDepartment.weightedScore60}分）。建议以中央 CoE 复用领先部门底座，向滞后业务线派驻 FDE 混编小队填平断层。`
          : `"${highestDepartment.name}" (${highestDepartment.weightedScore60}) outpaces "${lowestDepartment.name}" (${lowestDepartment.weightedScore60}). Reuse central platform patterns via embedded FDE pods to close the gap.`,
    });
  const it = summaries.find((department) => department.id === "digital_it");
  const businessDepartments = summaries.filter((department) => department.id !== "digital_it");
  if (it && businessDepartments.length > 0) {
    const businessTechAverage =
      businessDepartments.reduce((sum, department) => sum + department.dimAvgs.tech, 0) /
      businessDepartments.length;
    it.dimAvgs.tech - businessTechAverage >= 1 &&
      alerts.push({
        id: "it_biz_perception_gap",
        severity: "warning",
        title:
          lang === "zh"
            ? "“平台建成 vs 业务无感”最后一公里断层"
            : "Last-Mile Gap: IT Platform Score Exceeds Business Experience",
        desc:
          lang === "zh"
            ? `数智化/IT 对技术平台自评 ${it.dimAvgs.tech.toFixed(1)} 分，但各业务线平均体感仅 ${businessTechAverage.toFixed(1)} 分。说明底座能力尚未内嵌进业务日常工作流（ELN/EDC/RIM/QMS）与 SOP。`
            : `IT scores Tech at ${it.dimAvgs.tech.toFixed(1)}, whereas business units average ${businessTechAverage.toFixed(1)} — signaling platform capabilities haven't embedded into daily SOPs.`,
      });
  }
  const qa = summaries.find((department) => department.id === "cmc_qa");
  const advancedFrontlineDepartments = businessDepartments.filter(
    (department) => department.id !== "cmc_qa" && department.dimAvgs.usecase >= 3.3,
  );
  if (qa && qa.dimAvgs.gov <= 2.5 && advancedFrontlineDepartments.length > 0) {
    const departmentNames = advancedFrontlineDepartments
      .map((department) => department.name)
      .join(lang === "zh" ? "、" : ", ");
    alerts.push({
      id: "frontline_qa_collision",
      severity: "danger",
      title:
        lang === "zh"
          ? "前线场景提速与 QA 质量验证脱节预警"
          : "Compliance Collision Risk: Frontline Scaling Faster than QA Readiness",
      desc:
        lang === "zh"
          ? `${departmentNames} 的场景应用已达 3.3+ 分，但质量/CMC 部门合规成熟度仅 ${qa.dimAvgs.gov.toFixed(1)} 分。亟需对齐 CSA 风险分级标准，防止试点转投产时卡壳。`
          : `${departmentNames} reached 3.3+ in Use Cases while QA/CMC Governance sits at ${qa.dimAvgs.gov.toFixed(1)}. Align CSA risk tiers immediately before production rollout.`,
    });
  }
  return alerts;
}
function recommendActions(input) {
  const {
    effectiveStage,
    isGovernanceGated,
    dimStats,
    imbalances,
    failedRedlines,
    profileId,
    crossDeptAlerts,
    lang,
  } = input;
  const recommendations = [];
  const seenKeys = new Set();
  const addRecommendation = (recommendation) => {
    seenKeys.has(recommendation.key) ||
      recommendations.length >= 4 ||
      (seenKeys.add(recommendation.key), recommendations.push(recommendation));
  };
  if (
    ((isGovernanceGated || imbalances.some((alert) => alert.id === "tech_ahead_gov_lag")) &&
      addRecommendation({
        key: "gov_gate_p0",
        priority: "P0",
        title:
          lang === "zh"
            ? "打通 IT + QA + 法务风险分级闸口与 AI 资产台账"
            : "Establish Risk-Tiered QA/Legal Gates & Central Agent Registry",
        owners:
          lang === "zh" ? "QA + 法务合规 + IT 架构" : "QA + Legal/Compliance + IT Architecture",
        body:
          lang === "zh"
            ? "优先完成在用 AI/智能体盘点建账，区分“非 GxP 白名单快审”与“受监管 GxP 辅助（强制人工签核 HITL + 版本冻结）”，降低合规与泄密返工风险。"
            : "Complete an enterprise AI/Agent inventory and separate low-risk non-GxP fast-tracks from GxP-adjacent workflows requiring pinned models and mandatory HITL sign-off.",
        neutralCapability:
          lang === "zh"
            ? "智能体身份注册台账 + 合规审计网关 + DLP 策略引擎"
            : "Agent IAM Registry + Policy Gateway + DLP Guardrails",
      }),
    imbalances.some((alert) => alert.id === "strong_model_weak_data") &&
      addRecommendation({
        key: "data_ontology_p0",
        priority: "P0",
        title:
          lang === "zh"
            ? "避免孤立堆砌模型，夯实 FAIR 科学数据治理与语义本体（Ontology）"
            : "Prioritize FAIR Data Pipelines & Life-Sciences Semantic Ontology",
        owners:
          lang === "zh"
            ? "数据团队 + 研发/医学信息 + 临床数据管理"
            : "Data Engineering + R&D Informatics + Clinical DM",
        body:
          lang === "zh"
            ? "围绕高频高价值域建立复杂 PDF/化学式/临床表格解析流水线，对齐 CDISC/FHIR/IDMP 标准并构建“靶点—分子—试验—安全性”语义本体层，减少跨库问答偏差。"
            : "Build multimodal scientific parsing pipelines aligned to CDISC/FHIR/IDMP and model an enterprise Target–Compound–Trial–Safety ontology for reliable agent grounding.",
        neutralCapability:
          lang === "zh"
            ? "多模态科学数据湖仓 + 领域语义本体与混合检索接地"
            : "Unified Scientific Lakehouse + Semantic Ontology & Hybrid Search",
      }),
    imbalances.some((alert) => alert.id === "strict_gov_weak_biz") &&
      addRecommendation({
        key: "fast_lane_portal_p0",
        priority: "P0",
        title:
          lang === "zh"
            ? "建设易用的官方安全 AI 工作台，开辟非 GxP 低风险快速通道"
            : "Launch High-UX Official AI Workspace with Non-GxP Fast-Track",
        owners:
          lang === "zh"
            ? "数智化平台 + QA + 核心业务线"
            : "Digital Platform + QA + Business Unit Leads",
        body:
          lang === "zh"
            ? "以“疏导”替代“围堵”：提供零数据留存、单点登录的企业级日常助手与文献检索能力，将非受监管办公场景纳入白名单快速通道，引导影子流量回归受控边界。"
            : "Replace blanket bans with a fast, zero-data-retention official assistant integrated into SSO/collaboration suites, pre-approving low-risk non-GxP literature & drafting tasks.",
        neutralCapability:
          lang === "zh"
            ? "零留存企业 AI 门户 + 协同套件内嵌助手 + 低代码场景工作流"
            : "Zero-Retention Enterprise AI Portal + Embedded Workflow Assistant",
      }),
    failedRedlines.length >= 2 && !seenKeys.has("gov_gate_p0"))
  ) {
    const redlineNames = failedRedlines
      .slice(0, 3)
      .map((question) => localize(question.title, lang).replace(/^\d+\.\s*/, ""))
      .join(lang === "zh" ? "、" : ", ");
    addRecommendation({
      key: "redline_remediation",
      priority: "P0",
      title:
        lang === "zh"
          ? `优先补齐「${redlineNames}」等 ${failedRedlines.length} 项治理红线底座`
          : `Address ${failedRedlines.length} Governance Redlines (${redlineNames}) First`,
      owners: lang === "zh" ? "信息安全 + QA + IT 运维" : "InfoSec + QA + IT Operations",
      body:
        lang === "zh"
          ? "明确分子结构 IP 与受试者 PHI 严禁外传红线，配置企业级敏感实体识别与防泄密（DLP）拦截，并为生产工作流建立模型升级前影响评估记录。"
          : "Enforce strict no-upload redlines for molecular structures and clinical PHI via automated DLP interception, and mandate pre-upgrade model regression checks.",
      neutralCapability:
        lang === "zh"
          ? "敏感数据分级脱敏拦截 (DLP) + 模型变更回归评测集"
          : "Automated Sensitivity Labeling / DLP + Model Regression Evals",
    });
  }
  crossDeptAlerts.length > 0 &&
    addRecommendation({
      key: "fde_pod_alignment",
      priority: "P1",
      title:
        lang === "zh"
          ? "推进「中央治理中枢 + 业务线混编交付小队」，弥合跨部门节奏断层"
          : "Pair Central CoE Guardrails with Embedded Delivery Pods",
      owners:
        lang === "zh"
          ? "数字化转型 PMO + 各业务线 + QA 代表"
          : "Transformation PMO + BU Leads + Embedded QA",
      body:
        lang === "zh"
          ? "由中央中枢统一供给安全网关与可复用知识组件，联合临床、医学/PV、CMC 业务专家组建跨职能敏捷小队，将能力真正嵌入日常 SOP。"
          : "Combine central platform/governance guardrails with cross-functional pods embedded inside Clinical, PV, and CMC teams to co-design SOP-integrated workflows.",
      neutralCapability:
        lang === "zh"
          ? "可复用智能体组件资产库 + 标准化系统连接协议"
          : "Shared Reusable Agent Registry + Standardized Tool Connectors",
    });
  const weakestFirst = [...dimStats].sort((left, right) => left.avg - right.avg);
  for (const dimension of weakestFirst) {
    if (recommendations.length >= 4) break;
    dimension.id === "tech"
      ? addRecommendation({
          key: "dim_tech",
          priority: dimension.avg < 3 ? "P1" : "P2",
          title:
            dimension.avg < 3
              ? lang === "zh"
                ? "建设统一企业 AI 模型网关，实现多模型路由与细粒度权限隔离"
                : "Build Unified AI Model Gateway with Multi-Model Routing & RBAC"
              : lang === "zh"
                ? "升级多智能体协同网格与科学基础模型编排能力"
                : "Advance to Multi-Agent Mesh & Bio-Foundation Model Orchestration",
          owners:
            lang === "zh"
              ? "AI 平台架构 + 信息安全 + 生信团队"
              : "AI Platform + InfoSec + Bioinformatics",
          body:
            dimension.avg < 3
              ? lang === "zh"
                ? "收敛分散工具调用至统一 AI Gateway，继承源业务系统细粒度 RBAC 权限，建立成本归集与全链路审计日志。"
                : "Consolidate fragmented SaaS/API usage behind an enterprise AI Gateway enforcing source-system RBAC inheritance, cost attribution, and full audit logging."
              : lang === "zh"
                ? `面向${profileId === "biotech" ? "分子生成与靶点发现" : "跨系统复杂业务流"}，协同调用通用推理模型与蛋白质/分子科学专有模型，并配置智能体独立身份与漂移监控。`
                : "Orchestrate general reasoning LLMs alongside specialized protein/molecular bio-models under dedicated agent identities and continuous drift telemetry.",
          neutralCapability:
            dimension.avg < 3
              ? lang === "zh"
                ? "企业级模型网关 + 源系统权限继承 + 调用可观测性"
                : "Enterprise AI Gateway + RBAC Inheritance + Cost/Audit Telemetry"
              : lang === "zh"
                ? "科学多智能体运行时 + 垂直科学模型路由 + AgentOps 评测"
                : "Scientific Multi-Agent Runtime + Bio-Model Catalog + AgentOps",
        })
      : dimension.id === "data"
        ? addRecommendation({
            key: "dim_data",
            priority: dimension.avg < 3 ? "P1" : "P2",
            title:
              dimension.avg < 3
                ? lang === "zh"
                  ? "建立医药红/黄/绿数据分级目录与跨部门高质量知识底座"
                  : "Establish Red/Amber/Green Data Tiers & Clean Cross-BU Knowledge Base"
                : lang === "zh"
                  ? "贯通 ELN/LIMS/EDC 干湿实验闭环与生命科学语义本体层"
                  : "Connect Wet-Dry Lab Flywheels & Enterprise Life-Sciences Ontology",
            owners:
              lang === "zh"
                ? "数据治理团队 + 研发/临床数据管理"
                : "Data Governance + R&D / Clinical Data Management",
            body:
              dimension.avg < 3
                ? lang === "zh"
                  ? "明确核心化合物 IP 与受试者 PHI 敏感分级，搭建支持扫描件、复杂临床图表与 SOP 版本控制的自动化文档解析与清洗流水线。"
                  : "Define molecular IP and clinical PHI sensitivity tiers, and deploy version-aware multimodal document parsing pipelines across SOPs and scientific literature."
                : lang === "zh"
                  ? "打通 ELN、LIMS、EDC、RIM、QMS 结构化数据及阴性实验回流，基于 FAIR 与 CDISC/FHIR 标准构建企业级语义本体图谱，支撑多跳可解释推理。"
                  : "Integrate ELN, LIMS, EDC, RIM, and QMS streams—including negative experimental results—into a FAIR/CDISC/FHIR semantic ontology for multi-hop reasoning.",
            neutralCapability:
              lang === "zh"
                ? "统一科学数据湖仓 + FAIR 元数据血缘 + 语义本体图谱"
                : "Unified Scientific Lakehouse + FAIR Lineage + Semantic Ontology",
          })
        : dimension.id === "usecase"
          ? addRecommendation({
              key: "dim_usecase",
              priority: dimension.avg < 3 ? "P1" : "P2",
              title:
                dimension.avg < 3
                  ? lang === "zh"
                    ? "收敛零散 PoC，聚焦 1–2 个高频场景建立量化基线闭环"
                    : "Consolidate Siloed PoCs into 1–2 High-Value Lighthouse Workflows"
                  : lang === "zh"
                    ? "向受控 GxP 核心流纵深嵌入，升级人机协同审阅签核作业流"
                    : "Embed into Regulated GxP Core with Human-in-the-Loop Sign-Off Flows",
              owners:
                lang === "zh"
                  ? "业务线负责人 + 跨职能交付小队 + 医学/临床/质量"
                  : "BU Leaders + Cross-Functional Pods + Clinical/Medical/QA",
              body:
                dimension.avg < 3
                  ? lang === "zh"
                    ? "优先切入医学情报检索、学术材料初筛或培训演练等非 GxP 高频痛点，上线前记录工时与质量基线，验证闭环后再横向推广。"
                    : "Focus first on high-frequency non-GxP workflows (medical intelligence, review pre-screening, training) with clear pre/post time & quality baselines."
                  : lang === "zh"
                    ? "拓展靶点尽调、受试者入组匹配、PV 安全叙事、eCTD 模块起草与工艺放行辅助，由专业人员把关关键审定节点并追踪周期改进指标。"
                    : "Scale into target due diligence, trial matching, PV narratives, eCTD authoring, and manufacturing release support with accountable specialist sign-offs.",
              neutralCapability:
                lang === "zh"
                  ? "SOP 内嵌领域智能体 + 人机协同签核工作台 + 价值度量看板"
                  : "SOP-Embedded Domain Agents + HITL Sign-Off Console + Value Telemetry",
            })
          : dimension.id === "gov" &&
            addRecommendation({
              key: "dim_gov",
              priority: dimension.avg < 3 ? "P1" : "P2",
              title:
                dimension.avg < 3
                  ? lang === "zh"
                    ? "前置引入 QA 与法务共建风险分级规范与全员合规培训"
                    : "Co-Build Early QA/Legal Risk Tiering & Workforce Enablement"
                  : lang === "zh"
                    ? "推进基于风险的 CSA 持续验证体系与生信+AI 复合人才培养"
                    : "Operationalize Continuous CSA Validation & Hybrid Bio-AI Talent",
              owners:
                lang === "zh"
                  ? "QA (CSV/CSA) + 注册法规 + 组织发展"
                  : "QA (CSV/CSA) + Regulatory Affairs + Talent Development",
              body:
                dimension.avg < 3
                  ? lang === "zh"
                    ? "制定预期用途（Intended Use）风险分级表，明确高风险环节人工签核要求，并面向全员开展敏感数据防泄密实操培训。"
                    : "Establish Intended-Use risk matrices with clear HITL rules and mandatory data-protection literacy across functions."
                  : lang === "zh"
                    ? "针对受监管辅助场景建立符合 CSA 理念的验证证据包、审计追踪（Audit Trail）与变更控制规范，同步培育跨学科复合梯队。"
                    : "Maintain CSA validation dossiers, compliant audit trails, and model change-control records alongside hybrid Bio-AI career pathways.",
              neutralCapability:
                lang === "zh"
                  ? "CSA 验证证据链管理 + 不可变审计追踪库 + 分岗位赋能体系"
                  : "CSA Provenance Management + Immutable Audit Trail + Role Enablement",
            });
  }
  recommendations.length < 4 &&
    effectiveStage.level >= 4 &&
    addRecommendation({
      key: "frontier_leap",
      priority: "P2",
      title:
        lang === "zh"
          ? "探索 L5 AI-Native 闭环：干湿实验数据飞轮与跨系统智能体协同"
          : "Explore L5 AI-Native Loops: Wet-Dry Data Flywheels & Agentic Mesh",
      owners:
        lang === "zh"
          ? "研发负责人 + 数字化架构 + 质量合规"
          : "R&D Leadership + Digital Architecture + Quality",
      body:
        lang === "zh"
          ? "探索计算设计—自动化实验验证—阴性数据回流闭环，并在持续合规护栏下稳步提升跨系统端到端协同效率。"
          : "Explore closed-loop computational design–lab validation–negative-data capture under continuous regulatory guardrails.",
      neutralCapability:
        lang === "zh"
          ? "闭环科学研发底座 + 实验室自动化接口 + 多智能体协同网络"
          : "Closed-Loop Scientific Platform + Lab Automation APIs + Multi-Agent Mesh",
    });
  return recommendations;
}
export { getImbalanceAlerts, getDepartmentAlerts, recommendActions };
