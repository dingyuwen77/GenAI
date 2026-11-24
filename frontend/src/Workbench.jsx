import * as React from "react";
import {
  ChartColumn,
  ClipboardList,
  Compass,
  FlaskConical,
  Globe,
  HeartHandshake,
  Printer,
  RotateCcw,
  SlidersHorizontal,
} from "lucide-react";
import { Diagnosis } from "./components/Diagnosis.jsx";
import { EvolutionBlueprint } from "./components/EvolutionBlueprint.jsx";
import { Questionnaire } from "./components/Questionnaire.jsx";
import { WorkbenchFooter } from "./components/WorkbenchFooter.jsx";
import { dimensions } from "./content/questionnaire.js";
import { createSampleDepartments, demoProfiles, weightProfiles } from "./content/samples.js";
import { localize, translations } from "./content/translations.js";
import { diagnose, getCompletion, normalizeWeights } from "./domain/assessment.js";

/** 从分享链接读取界面语言，中文是默认值。 */
function readInitialLanguage() {
  if (typeof window === "undefined") return "zh";
  const language = new URLSearchParams(window.location.search).get("lang");
  return language?.toLowerCase() === "en" ? "en" : "zh";
}

/** 工作台入口。答卷、权重和模拟配置存于当前浏览器页面的 React 状态。 */
const Workbench = () => {
  const [lang, setLanguage] = React.useState(readInitialLanguage);
  const [step, setStep] = React.useState("questionnaire");
  const [profileId, setProfileId] = React.useState("balanced");
  const [customWeights, setCustomWeights] = React.useState({
    tech: 25,
    data: 25,
    usecase: 25,
    gov: 25,
  });
  const [scores, setScores] = React.useState({});
  const [redlines, setRedlines] = React.useState({});
  const [selectedDemoId, setSelectedDemoId] = React.useState(null);
  const [isDemo, setIsDemo] = React.useState(false);
  const [departments, setDepartments] = React.useState(createSampleDepartments);
  const [activeTab, setActiveTab] = React.useState("tech");
  const [expandAll, setExpandAll] = React.useState(false);
  const [toast, setToast] = React.useState(null);
  const copy = translations[lang];
  React.useEffect(() => {
    try {
      // 旧发布版使用过该键。当前答卷只存在于页面状态。
      localStorage.removeItem("lifesci_ai_native_workbench_v2");
    } catch {}
  }, []);
  React.useEffect(() => {
    document.documentElement.lang = lang === "zh" ? "zh-CN" : "en";
    document.title = `${copy.appTitleMain} ${copy.appTitleCaveat}`;
    try {
      const url = new URL(window.location.href);
      url.searchParams.set("lang", lang);
      window.history.replaceState({}, "", url.toString());
    } catch {}
  }, [lang, copy.appTitleMain, copy.appTitleCaveat]);
  React.useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 2600);
    return () => window.clearTimeout(timer);
  }, [toast]);
  const weights = React.useMemo(() => {
    if (profileId === "custom") return customWeights;
    const currentProfile = weightProfiles.find((entry) => entry.id === profileId);
    return currentProfile ? currentProfile.weights : weightProfiles[0].weights;
  }, [profileId, customWeights]);
  const weightsPct = React.useMemo(() => normalizeWeights(weights), [weights]);
  const profile = React.useMemo(
    () => weightProfiles.find((entry) => entry.id === profileId) || weightProfiles[0],
    [profileId],
  );
  const completion = React.useMemo(
    () => getCompletion(scores, redlines, lang),
    [scores, redlines, lang],
  );
  const singleDiagnosis = React.useMemo(
    () =>
      diagnose({
        mode: "single",
        singleScores: scores,
        singleRedlines: redlines,
        departments: [],
        weights,
        profileId,
        lang,
      }),
    [scores, redlines, weights, profileId, lang],
  );
  const multiDeptDiagnosis = React.useMemo(
    () =>
      diagnose({
        mode: "multi_dept",
        singleScores: {},
        singleRedlines: {},
        departments,
        weights,
        profileId,
        lang,
      }),
    [departments, weights, profileId, lang],
  );
  const setQuestionScore = (questionId, score) => {
    setScores((previous) => ({
      ...previous,
      [questionId]: score,
    }));
    setSelectedDemoId(null);
    setIsDemo(false);
  };
  const setGovernanceAnswer = (questionId, answer) => {
    setRedlines((previous) => ({
      ...previous,
      [questionId]: answer,
    }));
    setSelectedDemoId(null);
    setIsDemo(false);
  };
  const resetQuestionnaire = () => {
    setScores({});
    setRedlines({});
    setSelectedDemoId(null);
    setIsDemo(false);
    setActiveTab("tech");
    setStep("questionnaire");
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
    setToast(copy.toastResetDone);
  };
  const loadDemoProfile = (demoId) => {
    const demoProfile = demoProfiles.find((entry) => entry.id === demoId);
    if (!demoProfile) return;
    setScores({ ...demoProfile.scores });
    setRedlines({ ...demoProfile.redlines });
    setSelectedDemoId(demoProfile.id);
    setIsDemo(true);
    setStep("report");
    window.scrollTo({ top: 0, behavior: "smooth" });
    setToast(`${copy.toastPresetLoaded}${localize(demoProfile.label, lang)}`);
  };
  const jumpToMissing = (missingItem) => {
    setStep("questionnaire");
    setActiveTab(missingItem.section);
    window.setTimeout(() => {
      const questionElement = document.getElementById(`item-${missingItem.id}`);
      questionElement &&
        questionElement.scrollIntoView({
          behavior: "smooth",
          block: "center",
        });
    }, 80);
  };
  const portalPath = lang === "en" ? "/en/" : "/";
  const printDate = new Date().toLocaleDateString(lang === "zh" ? "zh-CN" : "en-US", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });
  return (
    <div className="app-shell">
      <div className="print-only-header">
        <h1>
          {copy.appTitleMain} {copy.appTitleCaveat}
        </h1>
        <div className="print-only-meta">
          <span>{copy.printAnonNote}</span>
          <span>
            {localize(profile.shortName, lang)}
            {" · "}
            {printDate}
          </span>
        </div>
      </div>
      <header className="app-header no-print">
        <div className="header-inner">
          <div className="header-top">
            <div className="brand-group">
              <a href={portalPath} className="portal-back-pill">
                {copy.backToPortal}
              </a>
              <div className="brand-title-row">
                <div className="brand-icon" aria-hidden="true">
                  <HeartHandshake size={24} />
                </div>
                <div>
                  <h1 className="brand-title">
                    <span>{copy.appTitleMain}</span>
                    <span className="brand-caveat">{copy.appTitleCaveat}</span>
                  </h1>
                  <p className="brand-subtitle">{copy.appSubtitle}</p>
                </div>
              </div>
            </div>
            <div className="header-actions">
              <button
                type="button"
                className="btn btn-header-ghost"
                onClick={() => setLanguage(lang === "zh" ? "en" : "zh")}
              >
                <Globe size={15} />
                <span>{lang === "zh" ? "EN" : "中文"}</span>
              </button>
              {completion.totalAnswered > 0 && (
                <button type="button" className="btn btn-header-ghost" onClick={resetQuestionnaire}>
                  <RotateCcw size={15} />
                  <span>{copy.resetBlankBtn}</span>
                </button>
              )}
              {completion.isComplete && (
                <button
                  type="button"
                  className="btn btn-header-primary"
                  onClick={() => {
                    setStep("report");
                    window.setTimeout(() => window.print(), 120);
                  }}
                >
                  <Printer size={15} />
                  <span>{copy.printPdf}</span>
                </button>
              )}
            </div>
          </div>
          <div className="subsector-bar">
            <div className="subsector-head">
              <span className="subsector-label">
                <SlidersHorizontal size={14} />
                <span>{copy.profileLabel}</span>
              </span>
              <div className="subsector-pills">
                {weightProfiles.map((entry) => (
                  <button
                    key={entry.id}
                    type="button"
                    className={`subsector-pill ${profileId === entry.id ? "active" : ""}`}
                    onClick={() => setProfileId(entry.id)}
                  >
                    <span>{localize(entry.shortName, lang)}</span>
                    <span className="subsector-ratio">
                      {entry.weights.tech}
                      {"/"}
                      {entry.weights.data}
                      {"/"}
                      {entry.weights.usecase}
                      {"/"}
                      {entry.weights.gov}
                    </span>
                  </button>
                ))}
              </div>
            </div>
            <div className="subsector-note">{localize(profile.focusNote, lang)}</div>
            {profileId === "custom" && (
              <div className="custom-sliders-grid">
                {dimensions.map((dimension) => (
                  <label key={dimension.id} className="custom-slider-item">
                    <span>
                      {localize(dimension.shortName, lang)}
                      {": "}
                      <strong>
                        {weightsPct[dimension.id]}
                        {"%"}
                      </strong>
                    </span>
                    <input
                      type="range"
                      min={5}
                      max={60}
                      step={5}
                      value={customWeights[dimension.id]}
                      onChange={(event) =>
                        setCustomWeights((previous) => ({
                          ...previous,
                          [dimension.id]: Number(event.target.value),
                        }))
                      }
                    />
                  </label>
                ))}
              </div>
            )}
          </div>
        </div>
      </header>
      <div className="stepper-nav-wrap no-print">
        <nav className="stepper-nav" aria-label="Assessment Steps">
          <button
            type="button"
            className={`step-nav-btn ${step === "questionnaire" ? "active" : ""}`}
            onClick={() => setStep("questionnaire")}
          >
            <ClipboardList size={17} />
            <span>{copy.step1Tab}</span>
            <span className={`step-badge ${completion.isComplete ? "done" : ""}`}>
              {completion.totalAnswered}
              {"/"}
              {completion.totalRequired}
            </span>
          </button>
          <button
            type="button"
            className={`step-nav-btn ${step === "report" ? "active" : ""}`}
            onClick={() => setStep("report")}
          >
            <ChartColumn size={17} />
            <span>{copy.step2Tab}</span>
            {completion.isComplete && (
              <span className="step-badge done">
                {singleDiagnosis.weightedScore60.toFixed(0)}
                {"/60"}
              </span>
            )}
          </button>
          <button
            type="button"
            className={`step-nav-btn ${step === "blueprint" ? "active" : ""}`}
            onClick={() => setStep("blueprint")}
          >
            <Compass size={17} />
            <span>{copy.step3Tab}</span>
          </button>
        </nav>
      </div>
      {isDemo && (
        <div className="demo-mode-banner no-print">
          <div className="demo-mode-banner-inner">
            <span className="demo-mode-text">
              <FlaskConical size={16} />
              <span>{copy.demoBannerText}</span>
            </span>
            <button type="button" className="demo-clear-btn" onClick={resetQuestionnaire}>
              {copy.startFreshFromDemoBtn}
            </button>
          </div>
        </div>
      )}
      <main className="page-container">
        {step === "questionnaire" && (
          <Questionnaire
            lang={lang}
            activeTab={activeTab}
            setActiveTab={setActiveTab}
            expandAll={expandAll}
            setExpandAll={setExpandAll}
            scores={scores}
            redlines={redlines}
            weightsPct={weightsPct}
            completion={completion}
            onScoreChange={setQuestionScore}
            onRedlineChange={setGovernanceAnswer}
            onGoToReport={() => {
              setStep("report");
              window.scrollTo({
                top: 0,
                behavior: "smooth",
              });
            }}
          />
        )}
        {step === "report" && (
          <Diagnosis
            lang={lang}
            completion={completion}
            diagnosis={singleDiagnosis}
            onJumpToMissing={jumpToMissing}
            onBackToQuestionnaire={() => {
              setStep("questionnaire");
              window.scrollTo({
                top: 0,
                behavior: "smooth",
              });
            }}
            onGoToBlueprint={() => {
              setStep("blueprint");
              window.scrollTo({
                top: 0,
                behavior: "smooth",
              });
            }}
          />
        )}
        {step === "blueprint" && (
          <EvolutionBlueprint
            lang={lang}
            hasSelfScore={completion.isComplete}
            singleDiagnosis={singleDiagnosis}
            multiDeptDiagnosis={multiDeptDiagnosis}
            departments={departments}
            onToggleDeptEnabled={(departmentId) =>
              setDepartments((previous) =>
                previous.map((department) =>
                  department.id === departmentId
                    ? {
                        ...department,
                        enabled: !department.enabled,
                      }
                    : department,
                ),
              )
            }
            onDeptWeightChange={(departmentId, weight) =>
              setDepartments((previous) =>
                previous.map((department) =>
                  department.id === departmentId
                    ? {
                        ...department,
                        weight: Math.max(5, Math.min(60, weight)),
                      }
                    : department,
                ),
              )
            }
            onResetSampleDepts={() => setDepartments(createSampleDepartments())}
          />
        )}
        <WorkbenchFooter
          lang={lang}
          activePresetId={selectedDemoId}
          onLoadDemoPreset={loadDemoProfile}
        />
      </main>
      {toast && (
        <div className="toast-container no-print" aria-live="polite">
          <div className="toast show">{toast}</div>
        </div>
      )}
    </div>
  );
};
export { Workbench };
