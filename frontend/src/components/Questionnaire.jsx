import { ArrowRight, CircleCheck, CircleDashed, OctagonAlert, Sparkles } from "lucide-react";
import { FeatureIcon } from "./FeatureIcon.jsx";
import { dimensions, governanceQuestions } from "../content/questionnaire.js";
import { localize, translations } from "../content/translations.js";

/** 分维度作答、治理红线与填写进度。 */
const assessmentSections = ["tech", "data", "usecase", "gov", "redline"];
const Questionnaire = ({
  lang,
  activeTab,
  setActiveTab,
  expandAll,
  setExpandAll,
  scores,
  redlines,
  weightsPct,
  completion,
  onScoreChange,
  onRedlineChange,
  onGoToReport,
}) => {
  const copy = translations[lang];
  const completionPercent = Math.round((completion.totalAnswered / completion.totalRequired) * 100);
  const getDimensionProgress = (dimensionId) => {
    const dimension = dimensions.find((entry) => entry.id === dimensionId);
    const answered = dimension.indicators.filter(
      (question) => typeof scores[question.id] == "number",
    ).length;
    const totalScore = dimension.indicators.reduce(
      (sum, question) => sum + (scores[question.id] || 0),
      0,
    );
    const average =
      answered === dimension.indicators.length
        ? (totalScore / dimension.indicators.length).toFixed(1)
        : null;
    return {
      answered,
      total: dimension.indicators.length,
      avg: average,
    };
  };
  const answeredRedlines = governanceQuestions.filter(
    (question) => typeof redlines[question.id] == "boolean",
  ).length;
  const selectSection = (sectionId) => {
    if ((setActiveTab(sectionId), expandAll)) {
      const section = document.getElementById(`section-${sectionId}`);
      section &&
        section.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
    }
  };
  const moveSection = (sectionId) => {
    sectionId &&
      (setActiveTab(sectionId),
      window.scrollTo({
        top: 140,
        behavior: "smooth",
      }));
  };
  return (
    <div className="questionnaire-page">
      <div className={`progress-hero-card no-print ${completion.isComplete ? "is-complete" : ""}`}>
        <div className="progress-hero-top">
          <div className="progress-hero-info">
            <div className="progress-hero-title">
              {completion.isComplete ? (
                <CircleCheck size={20} className="icon-teal" />
              ) : (
                <CircleDashed size={20} className="icon-primary" />
              )}
              <span>{copy.progressTitle}</span>
              <span className="progress-count-pill">
                {copy.answeredCount
                  .replace("{done}", String(completion.totalAnswered))
                  .replace("{total}", String(completion.totalRequired))}
              </span>
            </div>
            <p className="progress-hero-sub">
              {completion.isComplete ? copy.progressSubDone : copy.progressSubBlank}
            </p>
          </div>
          {completion.isComplete && (
            <button type="button" className="btn-cta-report" onClick={onGoToReport}>
              <Sparkles size={16} />
              <span>{copy.viewReportNowBtn}</span>
            </button>
          )}
        </div>
        <div className="progress-track-outer">
          <div
            className="progress-track-fill"
            style={{
              width: `${completionPercent}%`,
            }}
          />
        </div>
      </div>
      <div className="tabs-bar no-print">
        <div className="tabs-list" role="tablist">
          {dimensions.map((dimension) => {
            const progress = getDimensionProgress(dimension.id);
            const isComplete = progress.answered === progress.total;
            const isActive = !expandAll && activeTab === dimension.id;
            return (
              <button
                key={dimension.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                className={`tab-btn ${isActive ? "active" : ""} ${isComplete ? "done-tab" : ""}`}
                onClick={() => selectSection(dimension.id)}
              >
                <FeatureIcon name={dimension.iconKey} size={15} />
                <span>
                  {dimension.num} {localize(dimension.shortName, lang)}
                </span>
                <span className="tab-score-badge">
                  {isComplete ? `✓ ${progress.avg}` : `${progress.answered}/${progress.total}`}
                </span>
              </button>
            );
          })}
          <button
            type="button"
            role="tab"
            aria-selected={!expandAll && activeTab === "redline"}
            className={`tab-btn ${!expandAll && activeTab === "redline" ? "active" : ""} ${answeredRedlines === 6 ? "done-tab" : ""}`}
            onClick={() => selectSection("redline")}
          >
            <OctagonAlert size={15} />
            <span>{copy.redlineTab}</span>
            <span className="tab-score-badge">
              {answeredRedlines === 6 ? "✓ 6/6" : `${answeredRedlines}/6`}
            </span>
          </button>
        </div>
        <button
          type="button"
          className={`view-toggle-btn ${expandAll ? "expanded" : ""}`}
          onClick={() => setExpandAll(!expandAll)}
        >
          {expandAll ? copy.collapseTabs : copy.expandAll}
        </button>
      </div>
      {dimensions.map((dimension, index) => {
        const progress = getDimensionProgress(dimension.id);
        const weight = weightsPct[dimension.id];
        const isHidden = !expandAll && activeTab !== dimension.id;
        const previousSection = index > 0 ? assessmentSections[index - 1] : null;
        const nextSection = assessmentSections[index + 1];
        return (
          <article
            key={dimension.id}
            id={`section-${dimension.id}`}
            className={`dimension-section ${isHidden ? "hidden-tab" : ""}`}
          >
            <div className="dimension-header">
              <div className="dimension-title-wrap">
                <div className={`dim-icon-box theme-${dimension.id}`}>
                  <FeatureIcon name={dimension.iconKey} size={20} />
                </div>
                <div>
                  <h2 className="dimension-title">
                    {dimension.num}
                    {" · "}
                    {localize(dimension.name, lang)}
                  </h2>
                  <div className="dimension-en">{localize(dimension.subtitle, lang)}</div>
                </div>
              </div>
              <div className="dim-pills-right">
                <span className="dim-weight-pill">
                  {copy.weightTag} {weight}
                  {"%"}
                </span>
                <span className="dim-live-pill">
                  {progress.avg
                    ? `${copy.currentAvg} ${progress.avg} / 5.0`
                    : `${progress.answered} / ${progress.total}`}
                </span>
              </div>
            </div>
            {dimension.indicators.map((question) => {
              const selectedScore = scores[question.id];
              const isAnswered = typeof selectedScore == "number";
              return (
                <div
                  key={question.id}
                  id={`item-${question.id}`}
                  className={`indicator-card ${isAnswered ? "card-answered" : "card-unanswered"}`}
                >
                  <div className="indicator-head">
                    <div className="indicator-title-group">
                      <span className="ind-mini-icon">
                        <FeatureIcon name={question.iconKey} size={16} />
                      </span>
                      <span className="indicator-name">
                        {question.code} {localize(question.name, lang)}
                      </span>
                    </div>
                    {isAnswered ? (
                      <span className={`indicator-current lvl-${selectedScore}`}>
                        {copy.selectedLevel}
                        {": L"}
                        {selectedScore}
                        {" ("}
                        {selectedScore}
                        {")"}
                      </span>
                    ) : (
                      <span className="indicator-pending-pill">{copy.pleaseSelectPrompt}</span>
                    )}
                  </div>
                  <div
                    className="level-options"
                    role="radiogroup"
                    aria-label={localize(question.name, lang)}
                  >
                    {question.levels.map((level, index) => {
                      const score = index + 1;
                      const isSelected = selectedScore === score;
                      return (
                        <button
                          key={score}
                          type="button"
                          role="radio"
                          aria-checked={isSelected}
                          className={`level-option ${isSelected ? "selected" : ""}`}
                          onClick={() => onScoreChange(question.id, score)}
                        >
                          <span className={`level-badge lvl-${score}`}>
                            {"L"}
                            {score}
                            {" · "}
                            {score}
                          </span>
                          <span className="level-desc">{localize(level, lang)}</span>
                          <span className="level-check" aria-hidden="true" />
                        </button>
                      );
                    })}
                  </div>
                  <div className="l5-spotlight-bar">
                    <Sparkles size={14} className="l5-icon" />
                    <span>{localize(question.l5Spotlight, lang)}</span>
                  </div>
                </div>
              );
            })}
            {!expandAll && (
              <div className="tab-footer-nav no-print">
                <button
                  type="button"
                  className="btn-nav"
                  disabled={!previousSection}
                  onClick={() => moveSection(previousSection)}
                >
                  {copy.prevSection}
                </button>
                <span className="step-counter">
                  {index + 1}
                  {" / 5"}
                </span>
                <button
                  type="button"
                  className="btn-nav primary"
                  onClick={() => moveSection(nextSection)}
                >
                  {copy.nextSection}
                </button>
              </div>
            )}
          </article>
        );
      })}
      <article
        id="section-redline"
        className={`dimension-section ${!expandAll && activeTab !== "redline" ? "hidden-tab" : ""}`}
      >
        <div className="dimension-header">
          <div className="dimension-title-wrap">
            <div className="dim-icon-box theme-redline">
              <OctagonAlert size={20} />
            </div>
            <div>
              <h2 className="dimension-title">{copy.redlineSectionTitle}</h2>
              <div className="dimension-en">{"L3 Governance Watershed Safeguards"}</div>
            </div>
          </div>
          <span className="dim-live-pill">
            {answeredRedlines}
            {" / 6"}
          </span>
        </div>
        <div className="redline-intro">{copy.redlineIntro}</div>
        <div className="redline-list">
          {governanceQuestions.map((question) => {
            const answer = redlines[question.id];
            const isPassing = answer === true;
            const isFailing = answer === false;
            const statusClass = isPassing
              ? "status-pass"
              : isFailing
                ? "status-fail"
                : "status-unanswered";
            return (
              <div
                key={question.id}
                id={`item-${question.id}`}
                className={`redline-item ${statusClass}`}
              >
                <div className="redline-text">
                  <div className="redline-title">{localize(question.title, lang)}</div>
                  <div className="redline-desc">{localize(question.question, lang)}</div>
                </div>
                <div className="yn-group" role="group" aria-label={localize(question.title, lang)}>
                  <button
                    type="button"
                    className={`yn-btn ${isPassing ? "active-yes" : ""}`}
                    onClick={() => onRedlineChange(question.id, true)}
                  >
                    {copy.yesBtn}
                  </button>
                  <button
                    type="button"
                    className={`yn-btn ${isFailing ? "active-no" : ""}`}
                    onClick={() => onRedlineChange(question.id, false)}
                  >
                    {copy.noBtn}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
        <div className="tab-footer-nav no-print">
          {expandAll ? (
            <span />
          ) : (
            <button type="button" className="btn-nav" onClick={() => moveSection("gov")}>
              {copy.prevSection}
            </button>
          )}
          <button
            type="button"
            className={`btn-cta-report ${completion.isComplete ? "" : "subtle"}`}
            onClick={onGoToReport}
          >
            <span>{copy.viewReportNowBtn}</span>
            <ArrowRight size={16} />
          </button>
        </div>
      </article>
    </div>
  );
};
export { Questionnaire };
