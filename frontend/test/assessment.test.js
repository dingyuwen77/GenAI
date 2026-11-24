import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { dimensions, governanceQuestions } from "../src/content/questionnaire.js";
import { createSampleDepartments, demoProfiles, weightProfiles } from "../src/content/samples.js";
import { aggregateDepartments, diagnose, getCompletion, normalizeWeights } from "../src/domain/assessment.js";

const questions = dimensions.flatMap((dimension) => dimension.indicators);
const balancedWeights = weightProfiles[0].weights;

function answerMap(items, values) {
  return Object.fromEntries(items.map((item, index) => [item.id, values[index]]));
}

function runPersonalAssessment(sample) {
  const profile = weightProfiles[sample.preset];
  const weights = sample.weights
    ? Object.fromEntries(dimensions.map(({ id }, index) => [id, sample.weights[index]]))
    : profile.weights;
  return diagnose({
    mode: "single",
    singleScores: answerMap(questions, sample.levels),
    singleRedlines: answerMap(governanceQuestions, sample.governance),
    weights,
    profileId: profile.id,
    lang: sample.lang,
  });
}

test("题库保持 12 道等级题、6 道治理题和双语选项顺序", () => {
  assert.equal(questions.length, 12);
  assert.equal(governanceQuestions.length, 6);
  assert.equal(new Set([...questions, ...governanceQuestions].map(({ id }) => id)).size, 18);
  assert.ok(questions.every((item) => item.levels.length === 5));
  assert.ok(questions.flatMap((item) => item.levels).every((level) => level.zh && level.en));
});

test("填答统计保留治理项的否，并按题库顺序列出缺项", () => {
  assert.equal(getCompletion({}, {}, "zh").totalAnswered, 0);
  const scores = answerMap(questions, Array(12).fill(3));
  const redlines = answerMap(governanceQuestions, Array(6).fill(false));
  delete scores.t1;
  const partial = getCompletion(scores, redlines, "en");
  assert.equal(partial.totalAnswered, 17);
  assert.equal(partial.answeredRedlines, 6);
  assert.deepEqual(partial.missingItems.map(({ id, section }) => [id, section]), [["t1", "tech"]]);
  assert.equal(getCompletion({ ...scores, t1: 3 }, redlines, "en").isComplete, true);
});

test("权重归一化的四维顺序保留原基线", () => {
  assert.deepEqual(normalizeWeights({ tech: 10, data: 25, usecase: 55, gov: 35 }), {
    tech: 8, data: 20, usecase: 44, gov: 28,
  });
  assert.deepEqual(normalizeWeights({}), balancedWeights);
});

test("高危演示画像得分为 33/60，三项红线将名义 L3 限至 L2", () => {
  const sample = demoProfiles.find(({ id }) => id === "high_risk_tech_ahead");
  const report = diagnose({
    mode: "single",
    singleScores: sample.scores,
    singleRedlines: sample.redlines,
    weights: balancedWeights,
    profileId: "balanced",
    lang: "zh",
  });
  assert.equal(report.weightedScore60, 33);
  assert.equal(report.maturityIndex100, 44);
  assert.equal(report.failedRedlines.length, 3);
  assert.equal(report.nominalStage.level, 3);
  assert.equal(report.effectiveStage.level, 2);
  assert.equal(report.recommendations[0].priority, "P0");
});

test("四个精确 0.5 舍入边界都进入下一成熟度阶段", () => {
  const cases = JSON.parse(readFileSync(new URL("../../tools/samples/tie-inputs.json", import.meta.url), "utf8"));
  const actual = cases.map((sample) => {
    const report = runPersonalAssessment(sample);
    return [report.weightedScore60, report.nominalStage.level, report.effectiveStage.level];
  });
  assert.deepEqual(actual, [[20.5, 2, 2], [32.5, 3, 3], [44.5, 4, 4], [54.5, 5, 5]]);
});

test("治理项的部门合计通过权重刚好 70% 时判为通过", () => {
  const departments = [
    { id: "primary", enabled: true, weight: 35, scores: { t1: 5 }, redlines: { r1: true } },
    { id: "secondary", enabled: true, weight: 15, scores: { t1: 1 }, redlines: { r1: false } },
    { id: "disabled", enabled: false, weight: 50, scores: { t1: 1 }, redlines: { r1: false } },
  ];
  const aggregate = aggregateDepartments(departments);
  assert.deepEqual(aggregate.normalizedDeptWeights, { primary: 70, secondary: 30 });
  assert.equal(aggregate.scores.t1, 3.8);
  assert.equal(aggregate.redlines.r1, true);
  departments[0].weight = 34;
  assert.equal(aggregateDepartments(departments).redlines.r1, false);
});

test("部门预设生成独立对象，并保留默认最高分与最低分", () => {
  const original = createSampleDepartments();
  const separate = createSampleDepartments();
  original[0].scores.t1 = 1;
  assert.notEqual(original[0].scores.t1, separate[0].scores.t1);
  const report = diagnose({
    mode: "multi_dept",
    departments: separate,
    weights: balancedWeights,
    profileId: "balanced",
    lang: "zh",
  });
  const scores = report.deptSummaries.map((department) => department.weightedScore60);
  assert.equal(scores.length, 6);
  assert.equal(Math.max(...scores), 40.8);
  assert.equal(Math.min(...scores), 25.8);
  assert.equal(report.crossDeptAlerts[0].id, "dept_gap_spread");
});
