import { dimensions, governanceQuestions } from "../content/questionnaire.js";
import { maturityStages } from "../content/stages.js";
import { localize } from "../content/translations.js";
import { getDepartmentAlerts, getImbalanceAlerts, recommendActions } from "./diagnosticGuidance.js";

/** 统计已答题目，并返回按界面顺序排列的缺项。 */
function getCompletion(scores, redlines, lang) {
  const missingItems = [];
  let answeredIndicators = 0;
  let answeredRedlines = 0;
  dimensions.forEach((dimension) => {
    dimension.indicators.forEach((question) => {
      const score = scores[question.id];
      if (typeof score === "number" && score >= 1 && score <= 5) {
        answeredIndicators += 1;
      } else {
        missingItems.push({
          id: question.id,
          section: dimension.id,
          label: `${question.code} ${localize(question.name, lang)}`,
        });
      }
    });
  });
  governanceQuestions.forEach((question) => {
    if (typeof redlines[question.id] === "boolean") {
      answeredRedlines += 1;
    } else {
      missingItems.push({
        id: question.id,
        section: "redline",
        label: localize(question.title, lang),
      });
    }
  });
  const totalAnswered = answeredIndicators + answeredRedlines;
  const totalRequired = 18;
  return {
    answeredIndicators,
    answeredRedlines,
    totalAnswered,
    totalRequired,
    isComplete: totalAnswered === totalRequired,
    missingItems,
  };
}
/** 将四维原始权重转成百分比，最后一维吸收显示精度的余量。 */
function normalizeWeights(weights) {
  const dimensionIds = ["tech", "data", "usecase", "gov"];
  const total = dimensionIds.reduce(
    (sum, dimensionId) => sum + Math.max(0, Number(weights[dimensionId]) || 0),
    0,
  );
  if (total <= 0)
    return {
      tech: 25,
      data: 25,
      usecase: 25,
      gov: 25,
    };
  const normalized = {
    tech: 25,
    data: 25,
    usecase: 25,
    gov: 25,
  };
  let roundedSoFar = 0;
  dimensionIds.forEach((dimensionId, index) => {
    if (index === dimensionIds.length - 1)
      normalized[dimensionId] = Number(Math.max(0, 100 - roundedSoFar).toFixed(1));
    else {
      const percentage = Number(
        ((Math.max(0, Number(weights[dimensionId]) || 0) / total) * 100).toFixed(1),
      );
      normalized[dimensionId] = percentage;
      roundedSoFar += percentage;
    }
  });
  return normalized;
}
/** 先向最接近的整数舍入，再按参考区间选成熟度阶段。 */
function getMaturityStage(score) {
  const rounded = Math.round(score);
  const bounded = Math.max(12, Math.min(60, rounded));
  return (
    maturityStages.find((stage) => bounded >= stage.min && bounded <= stage.max) ||
    maturityStages[0]
  );
}
/** 合并启用部门的答卷，治理项以通过部门的权重之和判定。 */
function aggregateDepartments(departments) {
  const enabledDepartments = departments.filter((department) => department.enabled);
  const includedDepartments = enabledDepartments.length > 0 ? enabledDepartments : departments;
  const totalWeight = includedDepartments.reduce(
    (sum, department) => sum + Math.max(1, Number(department.weight) || 1),
    0,
  );
  const normalizedDeptWeights = {};
  includedDepartments.forEach((department) => {
    normalizedDeptWeights[department.id] =
      (Math.max(1, Number(department.weight) || 1) / totalWeight) * 100;
  });
  const scores = {};
  dimensions.forEach((dimension) => {
    dimension.indicators.forEach((question) => {
      let weightedScore = 0;
      includedDepartments.forEach((department) => {
        const weight = (normalizedDeptWeights[department.id] || 0) / 100;
        const score = Math.max(1, Math.min(5, Number(department.scores[question.id]) || 1));
        weightedScore += score * weight;
      });
      scores[question.id] = Number(weightedScore.toFixed(2));
    });
  });
  const redlines = {};
  governanceQuestions.forEach((question) => {
    let passingWeight = 0;
    includedDepartments.forEach((department) => {
      const weight = (normalizedDeptWeights[department.id] || 0) / 100;
      if (department.redlines[question.id]) passingWeight += weight;
    });
    redlines[question.id] = passingWeight >= 0.7;
  });
  return {
    scores,
    redlines,
    normalizedDeptWeights,
  };
}
/** 用相同评分规则计算个人和部门成熟度，保留各阶段的舍入顺序。 */
function diagnose(input) {
  const { mode, singleScores, singleRedlines, departments, weights, profileId, lang } = input;
  const normalizedWeights = normalizeWeights(weights);
  const answers =
    mode === "multi_dept"
      ? aggregateDepartments(departments)
      : {
          scores: singleScores,
          redlines: singleRedlines,
          normalizedDeptWeights: {},
        };
  const dimStats = dimensions.map((dimension) => {
    const rawSum = Number(
      dimension.indicators
        .reduce(
          (sum, question) =>
            sum + Math.max(1, Math.min(5, Number(answers.scores[question.id]) || 1)),
          0,
        )
        .toFixed(2),
    );
    const avg = Number((rawSum / dimension.indicators.length).toFixed(1));
    const weightPct = normalizedWeights[dimension.id];
    const weightedContribution60 = Number((((rawSum / 3) * 12 * weightPct) / 100).toFixed(2));
    return {
      id: dimension.id,
      name: localize(dimension.name, lang),
      shortName: localize(dimension.shortName, lang),
      rawSum,
      avg,
      weightPct,
      weightedContribution60,
    };
  });
  const byId = {
    tech: dimStats[0],
    data: dimStats[1],
    usecase: dimStats[2],
    gov: dimStats[3],
  };
  const rawTotalScore = Number(
    dimStats.reduce((sum, dimension) => sum + dimension.rawSum, 0).toFixed(1),
  );
  // 先舍入四维平均，再计算并舍入 60 分制得分。改动顺序会改变阶段边界。
  const weightedAvg = Number(
    dimStats
      .reduce((sum, dimension) => sum + (dimension.avg * dimension.weightPct) / 100, 0)
      .toFixed(2),
  );
  const weightedScore60 = Number((weightedAvg * 12).toFixed(1));
  const maturityIndex100 = Math.max(
    0,
    Math.min(100, Math.round(((weightedScore60 - 12) / 48) * 100)),
  );
  const nominalStage = getMaturityStage(weightedScore60);
  const failedRedlines = governanceQuestions.filter((question) => !answers.redlines[question.id]);
  const isGovernanceGated = nominalStage.level >= 3 && failedRedlines.length >= 2;
  const effectiveStage = isGovernanceGated ? maturityStages[1] : nominalStage;
  const averages = dimStats.map((dimension) => dimension.avg);
  const maxAvg = Math.max(...averages);
  const minAvg = Math.min(...averages);
  const spread = Number((maxAvg - minAvg).toFixed(1));
  const strongestDims = spread > 0 ? dimStats.filter((dimension) => dimension.avg === maxAvg) : [];
  const weakestDims = spread > 0 ? dimStats.filter((dimension) => dimension.avg === minAvg) : [];
  const imbalances = getImbalanceAlerts({
    byId,
    maxAvg,
    minAvg,
    spread,
    weakestDims,
    profileId,
    lang,
  });
  const deptSummaries =
    mode === "multi_dept"
      ? summarizeDepartments(departments, answers.normalizedDeptWeights, normalizedWeights, lang)
      : [];
  const crossDeptAlerts = mode === "multi_dept" ? getDepartmentAlerts(deptSummaries, lang) : [];
  const recommendations = recommendActions({
    effectiveStage,
    isGovernanceGated,
    dimStats,
    imbalances,
    failedRedlines,
    profileId,
    crossDeptAlerts,
    lang,
  });
  return {
    dimStats,
    byId,
    rawTotalScore,
    weightedScore60,
    weightedAvg5: Number(weightedAvg.toFixed(1)),
    maturityIndex100,
    nominalStage,
    effectiveStage,
    isGovernanceGated,
    maxAvg,
    minAvg,
    spread,
    strongestDims,
    weakestDims,
    imbalances,
    failedRedlines,
    recommendations,
    deptSummaries,
    crossDeptAlerts,
  };
}
function summarizeDepartments(departments, departmentWeights, dimensionWeights, lang) {
  const enabledDepartments = departments.filter((department) => department.enabled);
  return (enabledDepartments.length > 0 ? enabledDepartments : departments).map((department) => {
    const dimAvgs = {
      tech: 1,
      data: 1,
      usecase: 1,
      gov: 1,
    };
    let rawTotalScore = 0;
    dimensions.forEach((dimension) => {
      const dimensionScore = dimension.indicators.reduce(
        (sum, question) =>
          sum + Math.max(1, Math.min(5, Number(department.scores[question.id]) || 1)),
        0,
      );
      rawTotalScore += dimensionScore;
      dimAvgs[dimension.id] = Number((dimensionScore / dimension.indicators.length).toFixed(1));
    });
    const weightedAverage =
      (dimAvgs.tech * dimensionWeights.tech +
        dimAvgs.data * dimensionWeights.data +
        dimAvgs.usecase * dimensionWeights.usecase +
        dimAvgs.gov * dimensionWeights.gov) /
      100;
    const weightedScore60 = Number((weightedAverage * 12).toFixed(1));
    const failedRedlineCount = governanceQuestions.filter(
      (question) => !department.redlines[question.id],
    ).length;
    return {
      id: department.id,
      name: department.customName?.trim() || localize(department.name, lang),
      weightPct: Number((departmentWeights[department.id] || 0).toFixed(1)),
      dimAvgs,
      rawTotalScore,
      weightedScore60,
      nominalStage: getMaturityStage(weightedScore60),
      failedRedlineCount,
    };
  });
}
export {
  getCompletion,
  normalizeWeights,
  getMaturityStage,
  aggregateDepartments,
  diagnose,
};
