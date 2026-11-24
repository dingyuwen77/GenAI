import * as React from "react";
import { Compass, Layers, Users } from "lucide-react";
import { DepartmentTable } from "./DepartmentTable.jsx";
import { MaturityRadar } from "./MaturityRadar.jsx";
import { architectureLayers, evolutionPhases } from "../content/blueprint.js";
import { dimensions } from "../content/questionnaire.js";
import { localize, translations } from "../content/translations.js";

/** 演进框架、架构层和跨部门模拟。 */
const EvolutionBlueprint = ({
  lang,
  hasSelfScore,
  singleDiagnosis,
  multiDeptDiagnosis,
  departments,
  onToggleDeptEnabled,
  onDeptWeightChange,
  onResetSampleDepts,
}) => {
  const copy = translations[lang];
  const [overlayDeptId, setOverlayDeptId] = React.useState("discovery");
  const currentLevel = hasSelfScore ? singleDiagnosis.effectiveStage.level : 0;
  const priorityDimensions = hasSelfScore
    ? new Set(
        singleDiagnosis.dimStats
          .filter(
            (dimension) =>
              dimension.avg < 3 ||
              singleDiagnosis.weakestDims.some((weakest) => weakest.id === dimension.id),
          )
          .map((dimension) => dimension.id),
      )
    : new Set();
  const overlayDepartment =
    (overlayDeptId &&
      multiDeptDiagnosis.deptSummaries.find((department) => department.id === overlayDeptId)) ||
    null;
  return (
    <div className="blueprint-page-layout">
      <div className="dimension-section">
        <div className="dimension-header">
          <div className="dimension-title-wrap">
            <div className="dim-icon-box theme-tech">
              <Compass size={20} />
            </div>
            <div>
              <h2 className="dimension-title">{copy.blueprintHeroTitle}</h2>
              <div className="dimension-en">{copy.blueprintHeroSub}</div>
            </div>
          </div>
        </div>
        <div className="phases-grid">
          {evolutionPhases.map((phase) => {
            const isCurrent =
              hasSelfScore && currentLevel >= phase.minLevel && currentLevel <= phase.maxLevel;
            const isTarget =
              hasSelfScore &&
              ((currentLevel <= 3 && phase.phase === 2) ||
                (currentLevel === 4 && phase.phase === 3));
            return (
              <div
                key={phase.phase}
                className={`phase-card ${isCurrent ? "phase-current" : ""} ${isTarget ? "phase-next" : ""}`}
              >
                <div className="phase-card-top">
                  <span className="phase-range-chip">{phase.stageRange}</span>
                  {isCurrent && (
                    <span className="phase-status-badge current">{copy.phaseCurrentBadge}</span>
                  )}
                  {!isCurrent && isTarget && (
                    <span className="phase-status-badge next">{copy.phaseTargetBadge}</span>
                  )}
                </div>
                <h3 className="phase-title">{localize(phase.title, lang)}</h3>
                <div className="phase-detail-block">
                  <div className="phase-detail-label">{copy.humanRoleLabel}</div>
                  <div className="phase-detail-val">{localize(phase.humanRole, lang)}</div>
                </div>
                <div className="phase-detail-block">
                  <div className="phase-detail-label">{copy.agentRoleLabel}</div>
                  <div className="phase-detail-val">{localize(phase.agentRole, lang)}</div>
                </div>
                <div className="phase-detail-block">
                  <div className="phase-detail-label">{copy.scenarioLabel}</div>
                  <div className="phase-detail-val">{localize(phase.pharmaScenario, lang)}</div>
                </div>
                <div className="phase-detail-block">
                  <div className="phase-detail-label">{copy.mechanismLabel}</div>
                  <div className="phase-detail-val">{localize(phase.operatingMechanism, lang)}</div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
      <div className="dimension-section">
        <div className="dimension-header">
          <div className="dimension-title-wrap">
            <div className="dim-icon-box theme-data">
              <Layers size={20} />
            </div>
            <div>
              <h2 className="dimension-title">{copy.stackSectionTitle}</h2>
              <div className="dimension-en">{copy.stackSectionSub}</div>
            </div>
          </div>
        </div>
        <div className="stack-layers-list">
          {architectureLayers.map((layer) => {
            const dimension = dimensions.find((entry) => entry.id === layer.linkedDimension);
            const stats = singleDiagnosis.byId[layer.linkedDimension];
            const isPriority = priorityDimensions.has(layer.linkedDimension);
            return (
              <div
                key={layer.id}
                className={`stack-layer-card ${isPriority ? "priority-layer" : ""}`}
              >
                <div className="stack-layer-head">
                  <div className="stack-layer-title-group">
                    <span className="stack-layer-no">{layer.layerNo}</span>
                    <div>
                      <h3 className="stack-layer-name">{localize(layer.name, lang)}</h3>
                      <p className="stack-layer-focus">{localize(layer.capabilityFocus, lang)}</p>
                    </div>
                  </div>
                  {hasSelfScore && (
                    <div className="stack-layer-meta">
                      <span className="stack-dim-link">
                        {localize(dimension.shortName, lang)}
                        {": "}
                        {stats.avg.toFixed(1)}
                      </span>
                      <span className={`stack-priority-pill ${isPriority ? "urgent" : "ready"}`}>
                        {isPriority ? copy.priorityLayerBadge : copy.healthyLayerBadge}
                      </span>
                    </div>
                  )}
                </div>
                <div className="stack-chips-row">
                  {layer.neutralComponents.map((chip, index) => (
                    <span key={index} className="stack-chip">
                      {localize(chip, lang)}
                    </span>
                  ))}
                </div>
                <div className="stack-milestone">
                  <strong>{"L5 AI-Native: "}</strong>
                  {localize(layer.frontierMilestone, lang)}
                </div>
              </div>
            );
          })}
        </div>
      </div>
      <div className="dimension-section">
        <div className="dimension-header">
          <div className="dimension-title-wrap">
            <div className="dim-icon-box theme-usecase">
              <Users size={20} />
            </div>
            <div>
              <h2 className="dimension-title">{copy.multiDeptSectionTitle}</h2>
              <div className="dimension-en">{copy.multiDeptSectionSub}</div>
            </div>
          </div>
        </div>
        <div className="sandbox-split-grid">
          <div>
            <DepartmentTable
              lang={lang}
              departments={departments}
              diagnosis={multiDeptDiagnosis}
              overlayDeptId={overlayDeptId}
              onSelectOverlayDept={setOverlayDeptId}
              onToggleDeptEnabled={onToggleDeptEnabled}
              onDeptWeightChange={onDeptWeightChange}
              onResetSampleDepts={onResetSampleDepts}
            />
          </div>
          <div className="sandbox-radar-panel">
            <MaturityRadar
              currentVals={{
                tech: multiDeptDiagnosis.byId.tech.avg,
                data: multiDeptDiagnosis.byId.data.avg,
                usecase: multiDeptDiagnosis.byId.usecase.avg,
                gov: multiDeptDiagnosis.byId.gov.avg,
              }}
              overlayVals={overlayDepartment ? overlayDepartment.dimAvgs : null}
              overlayLabel={overlayDepartment == null ? undefined : overlayDepartment.name}
              lang={lang}
              labels={{
                tech: multiDeptDiagnosis.byId.tech.shortName,
                data: multiDeptDiagnosis.byId.data.shortName,
                usecase: multiDeptDiagnosis.byId.usecase.shortName,
                gov: multiDeptDiagnosis.byId.gov.shortName,
                legendCurrent: lang === "zh" ? "部门加权均值" : "Weighted Dept Mean",
                legendL3: copy.radarLegendL3,
                legendDept: copy.radarLegendDept,
              }}
            />
          </div>
        </div>
      </div>
    </div>
  );
};
export { EvolutionBlueprint };
