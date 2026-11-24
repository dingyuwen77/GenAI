import {
  Activity,
  ArrowLeft,
  ArrowRight,
  Award,
  Compass,
  ListChecks,
  ShieldAlert,
  Sparkles,
  TriangleAlert,
} from "lucide-react";
import { MaturityRadar } from "./MaturityRadar.jsx";
import { maturityStages } from "../content/stages.js";
import { localize, translations } from "../content/translations.js";

/** 缺项导航、诊断分数、风险警示和建议。 */
function getBandColor(score) {
  return score < 1.8
    ? "#dc2626"
    : score < 2.8
      ? "#d97706"
      : score < 3.8
        ? "#2563eb"
        : score < 4.6
          ? "#0d9488"
          : "#059669";
}
const Diagnosis = ({
  lang,
  completion,
  diagnosis,
  onJumpToMissing,
  onBackToQuestionnaire,
  onGoToBlueprint,
}) => {
  const copy = translations[lang];
  if (!completion.isComplete)
    return (
      <section className="incomplete-gate-card">
        <div className="incomplete-gate-icon">
          <ListChecks size={30} />
        </div>
        <h2 className="incomplete-gate-title">{copy.incompleteGateTitle}</h2>
        <p className="incomplete-gate-desc">
          {copy.incompleteGateDesc.replace("{done}", String(completion.totalAnswered))}
        </p>
        <div className="missing-chips-wrap">
          {completion.missingItems.map((item) => (
            <button
              key={item.id}
              type="button"
              className="missing-chip-btn"
              onClick={() => onJumpToMissing(item)}
            >
              <span>{item.label}</span>
              <ArrowRight size={13} />
            </button>
          ))}
        </div>
        {completion.missingItems.length > 0 && (
          <button
            type="button"
            className="btn-cta-report"
            onClick={() => onJumpToMissing(completion.missingItems[0])}
          >
            <span>{copy.jumpToFirstUnansweredBtn}</span>
          </button>
        )}
      </section>
    );
  const stageMarkerPercent = Math.max(
    6,
    Math.min(100, ((diagnosis.weightedScore60 - 12) / 48) * 94 + 6),
  );
  const strongestIds = new Set(diagnosis.strongestDims.map((dimension) => dimension.id));
  const weakestIds = new Set(diagnosis.weakestDims.map((dimension) => dimension.id));
  const failedCount = diagnosis.failedRedlines.length;
  const radarScores = {
    tech: diagnosis.byId.tech.avg,
    data: diagnosis.byId.data.avg,
    usecase: diagnosis.byId.usecase.avg,
    gov: diagnosis.byId.gov.avg,
  };
  return (
    <div className="report-page-layout" id="diagnosisDashboard">
      <div className="report-top-bar no-print">
        <button type="button" className="btn-nav" onClick={onBackToQuestionnaire}>
          <ArrowLeft
            size={15}
            style={{
              marginRight: 5,
              verticalAlign: "-2px",
            }}
          />
          {copy.backToEditBtn}
        </button>
        <button type="button" className="btn-nav primary" onClick={onGoToBlueprint}>
          <Compass
            size={15}
            style={{
              marginRight: 5,
              verticalAlign: "-2px",
            }}
          />
          {copy.step3Tab}
          {" →"}
        </button>
      </div>
      <div className="report-two-col-grid">
        <div className="dash-card">
          <div className="dash-section-title">
            <span className="card-heading-with-icon">
              <Award size={18} className="icon-primary" />
              <span>{copy.dashTitle}</span>
            </span>
            <span className="dash-subtle-meta">{copy.weightedScoreLabel}</span>
          </div>
          <div className="score-hero">
            <div className="score-numbers">
              <span className="total-score-val">
                {diagnosis.weightedScore60 % 1 === 0
                  ? diagnosis.weightedScore60.toFixed(0)
                  : diagnosis.weightedScore60.toFixed(1)}
              </span>
              <span className="total-score-max">{"/ 60"}</span>
              <span className="avg-score-pill">
                {copy.index100Sub} {diagnosis.maturityIndex100}
                {"/100"}
              </span>
            </div>
            <span className={`stage-badge ${diagnosis.effectiveStage.badgeClass}`}>
              {localize(diagnosis.effectiveStage.name, lang)}
            </span>
          </div>
          {Math.abs(diagnosis.weightedScore60 - diagnosis.rawTotalScore) >= 0.2 && (
            <div className="raw-score-footnote">
              {copy.rawScoreSub}
              {": "}
              {diagnosis.rawTotalScore.toFixed(1)}
              {" / 60 · Avg "}
              {diagnosis.weightedAvg5.toFixed(1)}
              {" / 5.0"}
            </div>
          )}
          {diagnosis.isGovernanceGated && (
            <div className="gov-gate-banner">
              <div className="gov-gate-title">
                <ShieldAlert size={16} />
                <span>{copy.govGateBannerTitle}</span>
              </div>
              <div className="gov-gate-desc">
                {copy.govGateBannerDesc
                  .replace("{nominal}", localize(diagnosis.nominalStage.name, lang))
                  .replace("{count}", String(failedCount))
                  .replace("{effective}", localize(diagnosis.effectiveStage.name, lang))}
              </div>
            </div>
          )}
          <div className="stage-meter">
            <div className="stage-bar-track">
              <div
                className="stage-bar-fill"
                style={{
                  width: `${stageMarkerPercent.toFixed(1)}%`,
                  backgroundColor: diagnosis.effectiveStage.color,
                }}
              />
            </div>
            <div className="stage-scale">
              {maturityStages.map((stage) => (
                <span
                  key={stage.level}
                  className={
                    stage.level === diagnosis.effectiveStage.level ? "current-stage-label" : ""
                  }
                >
                  {localize(stage.shortLabel, lang)}
                </span>
              ))}
            </div>
          </div>
          <div className="stage-summary-note">
            <div
              style={{
                marginBottom: 6,
              }}
            >
              <strong>{copy.paradigmLabel}</strong>
              {localize(diagnosis.effectiveStage.operatingParadigm, lang)}
            </div>
            <div>
              <strong>{copy.missionLabel}</strong>
              {localize(diagnosis.effectiveStage.mission, lang)}
            </div>
          </div>
        </div>
        <div className="dash-card">
          <div className="dash-section-title">
            <span className="card-heading-with-icon">
              <Activity size={18} className="icon-teal" />
              <span>{copy.radarTitle}</span>
            </span>
            <span className="dash-subtle-meta">{"L3 = 3.0 · L5 = 5.0"}</span>
          </div>
          <MaturityRadar
            currentVals={radarScores}
            lang={lang}
            labels={{
              tech: diagnosis.byId.tech.shortName,
              data: diagnosis.byId.data.shortName,
              usecase: diagnosis.byId.usecase.shortName,
              gov: diagnosis.byId.gov.shortName,
              legendCurrent: copy.radarLegendCurrent,
              legendL3: copy.radarLegendL3,
              legendDept: copy.radarLegendDept,
            }}
          />
          <div className="dim-bars-list">
            {diagnosis.dimStats.map((dimension) => {
              const percentage = (dimension.avg / 5) * 100;
              const color = getBandColor(dimension.avg);
              return (
                <div key={dimension.id} className="dim-bar-row">
                  <div className="dim-bar-head">
                    <span className="dim-bar-name">
                      {dimension.name}
                      <span className="dim-w-mini">
                        {dimension.weightPct}
                        {"%"}
                      </span>
                      {strongestIds.has(dimension.id) && (
                        <span className="tag-mini tag-strong">{copy.strongestTag}</span>
                      )}
                      {weakestIds.has(dimension.id) && (
                        <span className="tag-mini tag-weak">{copy.weakestTag}</span>
                      )}
                    </span>
                    <span className="dim-bar-val">
                      {dimension.avg.toFixed(1)} <span className="dim-max-sub">{"/ 5.0"}</span>
                    </span>
                  </div>
                  <div className="dim-bar-track">
                    <div
                      className="dim-bar-fill"
                      style={{
                        width: `${percentage}%`,
                        backgroundColor: color,
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
      <div className="report-two-col-grid">
        <div className="dash-card">
          <div className="dash-section-title">
            <span className="card-heading-with-icon">
              <TriangleAlert size={18} className="icon-amber" />
              <span>{copy.imbalanceTitle}</span>
            </span>
          </div>
          <div className="alert-stack">
            {diagnosis.imbalances.map((alert) => {
              const icon =
                alert.severity === "danger" ? "🚨" : alert.severity === "warning" ? "⚠️" : "✅";
              return (
                <div key={alert.id} className={`diag-box diag-${alert.severity}`}>
                  <div className="diag-box-title">
                    <span>{icon}</span>
                    <span>{alert.title}</span>
                  </div>
                  <div>{alert.desc}</div>
                </div>
              );
            })}
          </div>
        </div>
        <div className="dash-card">
          <div className="dash-section-title">
            <span className="card-heading-with-icon">
              <ShieldAlert size={18} className="icon-danger" />
              <span>{copy.redlineResultTitle}</span>
            </span>
            <span className="dash-subtle-meta">
              {6 - failedCount}
              {" / 6"}
            </span>
          </div>
          <div className="alert-stack">
            {failedCount >= 2 ? (
              <div className="diag-box diag-danger">
                <div className="diag-box-title">
                  <span>{"🛑"}</span>
                  <span>
                    {lang === "zh"
                      ? `存在 ${failedCount} 项红线缺口：尚未完全跨过 L3 治理分水岭`
                      : `${failedCount} Redline Gaps: Below L3 Governance Watershed`}
                  </span>
                </div>
                <ul className="redline-fail-list">
                  {diagnosis.failedRedlines.map((question) => (
                    <li key={question.id}>
                      <strong>
                        {localize(question.title, lang)}
                        {"："}
                      </strong>
                      {localize(question.riskTip, lang)}
                    </li>
                  ))}
                </ul>
              </div>
            ) : failedCount === 1 ? (
              <div className="diag-box diag-warning">
                <div className="diag-box-title">
                  <span>{"⚡"}</span>
                  <span>
                    {lang === "zh"
                      ? "排雷提示：仅剩 1 项红线待补齐"
                      : "Redline Watch: 1 Remaining Gap"}
                  </span>
                </div>
                <div>
                  <strong>
                    {localize(diagnosis.failedRedlines[0].title, lang)}
                    {"："}
                  </strong>
                  {localize(diagnosis.failedRedlines[0].riskTip, lang)}
                </div>
              </div>
            ) : (
              <div className="diag-box diag-success">
                <div className="diag-box-title">
                  <span>{"🛡️"}</span>
                  <span>
                    {lang === "zh"
                      ? "6 / 6 项治理红线全部具备：已拥有规模化推进的合规底座"
                      : "6 / 6 Redlines In Place: Solid Foundation for Governed Scale-Up"}
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
      <div className="dash-card full-width-actions-card">
        <div className="actions-card-header">
          <div className="card-heading-with-icon">
            <Sparkles size={19} className="icon-primary" />
            <div>
              <h3 className="actions-main-title">{copy.actionPlanTitle}</h3>
              <p className="actions-sub-title">{copy.actionPlanSub}</p>
            </div>
          </div>
        </div>
        <div className="rec-grid-2x2">
          {diagnosis.recommendations.map((recommendation, index) => (
            <div key={recommendation.key} className="rec-item">
              <div className="rec-head">
                <span className="rec-title">
                  <span className={`prio-tag prio-${recommendation.priority.toLowerCase()}`}>
                    {recommendation.priority}
                  </span>
                  <span>
                    {index + 1}
                    {". "}
                    {recommendation.title}
                  </span>
                </span>
              </div>
              <div className="rec-owners-row">
                <span className="rec-owners">
                  {copy.ownersPrefix}
                  {recommendation.owners}
                </span>
              </div>
              <div className="rec-body">{recommendation.body}</div>
              <div className="rec-arch-chip">
                <strong>{copy.neutralCapPrefix}</strong>
                <span>{recommendation.neutralCapability}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
export { Diagnosis };
