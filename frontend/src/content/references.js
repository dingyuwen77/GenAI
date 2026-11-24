/** 工作台方法论来源与免责声明。 */
const methodologySources = [
  {
    org: {
      zh: "德勤（Deloitte）",
      en: "Deloitte",
    },
    works: "《Building the AI-native enterprise》",
    contribution: {
      zh: "企业 AI 原生（AI-Native）架构重塑、数据与平台底座协同演进核心理念参考",
      en: "Theoretical inspiration on AI-native enterprise architecture and platform-data co-evolution",
    },
  },
  {
    org: {
      zh: "麦肯锡（McKinsey & Company）",
      en: "McKinsey & Company",
    },
    works: "《The Agentic Organization》 & 《The State of AI》",
    contribution: {
      zh: "智能体组织（Agentic Organization）人机协作范式、规模化价值捕获与治理卡点诊断框架参考",
      en: "Conceptual basis for agentic organizational operating models, scaling bottlenecks, and value capture",
    },
  },
  {
    org: {
      zh: "高德纳（Gartner）",
      en: "Gartner",
    },
    works: "《The AI-Shaped Organization Reimagines Work, Not Jobs》",
    contribution: {
      zh: "围绕“重构端到端工作流而非简单替代岗位”的流程嵌入度与人机角色分工评估视角参考",
      en: "Analytical lens on workflow re-imagination vs. isolated task automation and human-in-the-loop roles",
    },
  },
  {
    org: {
      zh: "波士顿咨询（BCG）",
      en: "Boston Consulting Group (BCG)",
    },
    works: "《Five Ways That AI Front-Runners Change How Work Gets Done》",
    contribution: {
      zh: "AI 领跑企业改变工作方式的五大实践特征、前线赋能与业务硬指标闭环测算思路参考",
      en: "Benchmarking perspective on how AI front-runners transform daily execution, talent enablement, and ROI",
    },
  },
];
const disclaimerNotices = [
  {
    iconKey: "unlink",
    title: {
      zh: "非官方与完全中立立场声明",
      en: "Independence & Non-Affiliation Notice",
    },
    body: {
      zh: "本工具系个人基于公开行业研究文献与生命科学数字化通用实践整理的学习交流与概念自测推演页，完全独立于任何科技厂商、云服务商、管理咨询机构、医药企业或创作者任职单位，绝不代表任何雇主、机构或组织的官方观点、产品路线、商业建议或政策立场。页面采用厂商中立的能力架构描述，不对任何特定商业软件或云服务构成推荐或背书。",
      en: "This workbench is an independent personal educational and conceptual self-assessment tool synthesized from publicly available industry literature. It is strictly independent of—and does not represent the views, positions, product roadmaps, or endorsements of—any technology vendor, cloud provider, consulting firm, pharmaceutical enterprise, or the creator’s employer.",
    },
  },
  {
    iconKey: "eyeOff",
    title: {
      zh: "100% 匿名自测与零数据留存承诺",
      en: "100% Anonymous & Zero Data Retention",
    },
    body: {
      zh: "本页面为纯浏览器前端本地静态运行程序（Client-Side Only），不设账号登录、不采集受测企业/部门名称或个人身份信息（PII）、不连接业务数据库、亦不调用任何外部大模型 API。您的所有点选状态仅在当前浏览器内存会话中临时计算，不会上传至任何服务器，亦不在服务端或本地磁盘持久化留存；刷新或关闭网页即自动彻底清空。",
      en: "This application runs 100% locally in your browser memory as a static client-side script. It requires no login, collects no organization names or personal identifiers (PII), connects to no backend database, and calls no external LLM APIs. Selections exist only transiently in page memory—nothing is transmitted or persisted, and refreshing or closing the tab erases all inputs.",
    },
  },
  {
    iconKey: "scale",
    title: {
      zh: "仅供参考 · 不构成专业或监管合规建议",
      en: "For Reference Only · Not Professional or GxP Advice",
    },
    body: {
      zh: "工具输出的得分、阶段判定、短板提示与演进建议均基于通用启发式测算模型生成，仅供读者自我审视与内部研讨启发参考，不构成任何企业管理咨询、法律合规意见、药监机构（NMPA / FDA / EMA 等）申报策略、GxP 计算机化系统验证（CSV / CSA）、临床医疗决策或投资承诺。涉及真实受监管业务部署前，请务必由贵司质量保证（QA）、法规注册与法务合规团队独立评估审定。",
      en: "All scores, maturity tiers, bottleneck alerts, and roadmap suggestions are heuristic illustrations for self-reflection only. They do not constitute management consulting, legal counsel, regulatory filing advice (FDA/EMA/NMPA), GxP Computer Software Assurance (CSA/CSV) validation, medical guidance, or commercial commitments. Always consult your internal QA, Regulatory, and Legal teams.",
    },
  },
  {
    iconKey: "shieldCheck",
    title: {
      zh: "行业信息安全与合规使用提醒",
      en: "Information Security & Regulatory Hygiene",
    },
    body: {
      zh: "本自测仅通过结构化等级选项完成作答，无需录入任何业务文本。在日常使用各类数字化及人工智能工具时，请严格遵守《中华人民共和国数据安全法》《个人信息保护法》《人类遗传资源管理条例》及所在单位信息安全规范，切勿在非受控环境中提交未公开化合物结构、临床受试者隐私（PHI）、商业秘密或未披露监管资料。",
      en: "This tool uses fixed multiple-choice anchors only and requires no free-text business data. Always adhere to applicable data protection, human genetic resources, patient privacy (PHI/HIPAA/GDPR/PIPL), and corporate confidentiality policies—never submit unpublished chemical structures, clinical subject data, or trade secrets into unauthorized systems.",
    },
  },
  {
    iconKey: "bookOpen",
    title: {
      zh: "学术与行业文献知识产权归属声明",
      en: "Intellectual Property & Citation Attribution",
    },
    body: {
      zh: "本工具测算逻辑在构建过程中参考并吸收了德勤（Deloitte）、麦肯锡（McKinsey & Company）、高德纳（Gartner）、波士顿咨询（BCG）等机构公开发表的 AI 转型与智能体组织研究报告之公开理论框架，并结合生物医药行业场景进行了独立改编设计。上述原报告名称、研究观点、商标及著作权均分别归属各原发布机构所有，特此致谢并声明权利归属。",
      en: "The conceptual framing and scoring heuristics draw inspiration from publicly published research by Deloitte, McKinsey & Company, Gartner, and Boston Consulting Group (BCG), adapted independently for life-sciences workflows. All cited report titles, trademarks, and copyrights belong exclusively to their respective publishing institutions.",
    },
  },
];

export { methodologySources, disclaimerNotices };
