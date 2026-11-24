import { CircleCheck, Eye, RotateCcw } from "lucide-react";
import { dimensions } from "../content/questionnaire.js";
import { localize, translations } from "../content/translations.js";
function getCellPalette(score) {
  return score < 2
    ? {
        bg: "#fef2f2",
        color: "#b91c1c",
      }
    : score < 3
      ? {
          bg: "#fffbeb",
          color: "#b45309",
        }
      : score < 4
        ? {
            bg: "#eff6ff",
            color: "#1d4ed8",
          }
        : score < 4.6
          ? {
              bg: "#f0fdfa",
              color: "#0f766e",
            }
          : {
              bg: "#ecfdf5",
              color: "#047857",
            };
}
const DepartmentTable = ({
  lang,
  departments,
  diagnosis,
  overlayDeptId,
  onSelectOverlayDept,
  onToggleDeptEnabled,
  onDeptWeightChange,
  onResetSampleDepts,
}) => {
  const copy = translations[lang];
  const summaryByDepartment = new Map(
    diagnosis.deptSummaries.map((summary) => [summary.id, summary]),
  );
  const dimensionIds = ["tech", "data", "usecase", "gov"];
  return (
    <div className="dept-sandbox-inner">
      <div className="overlay-picker-bar no-print">
        <div className="overlay-picker-left">
          <label htmlFor="deptOverlaySelect" className="overlay-picker-label">
            <Eye size={15} />
            {copy.deptOverlaySelect}
          </label>
          <select
            id="deptOverlaySelect"
            className="select-control"
            value={overlayDeptId || ""}
            onChange={(event) => onSelectOverlayDept(event.target.value || null)}
          >
            <option value="">{copy.deptOverlayNone}</option>
            {diagnosis.deptSummaries.map((summary) => (
              <option key={summary.id} value={summary.id}>
                {summary.name}
                {" ("}
                {summary.weightedScore60.toFixed(1)}
                {" / 60)"}
              </option>
            ))}
          </select>
        </div>
        <button type="button" className="view-toggle-btn" onClick={onResetSampleDepts}>
          <RotateCcw
            size={13}
            style={{
              marginRight: 5,
              verticalAlign: "-2px",
            }}
          />
          {copy.deptResetSample}
        </button>
      </div>
      <div className="matrix-table-wrap">
        <table className="matrix-table">
          <thead>
            <tr>
              <th>{copy.deptColName}</th>
              <th>{copy.deptColWeight}</th>
              {dimensions.map((dimension) => (
                <th
                  key={dimension.id}
                  style={{
                    textAlign: "center",
                  }}
                >
                  {localize(dimension.shortName, lang)}
                </th>
              ))}
              <th
                style={{
                  textAlign: "right",
                }}
              >
                {copy.deptColScore}
              </th>
              <th>{copy.deptColStage}</th>
              <th
                style={{
                  textAlign: "center",
                }}
              >
                {copy.deptColRedline}
              </th>
            </tr>
          </thead>
          <tbody>
            {departments.map((department) => {
              const name = department.customName?.trim() || localize(department.name, lang);
              const summary = summaryByDepartment.get(department.id);
              const isOverlay = overlayDeptId === department.id;
              const enabledCount = departments.filter((entry) => entry.enabled).length;
              return (
                <tr
                  key={department.id}
                  className={`${department.enabled ? "" : "row-disabled"} ${isOverlay ? "row-overlay-active" : ""}`}
                  onClick={() =>
                    department.enabled && onSelectOverlayDept(isOverlay ? null : department.id)
                  }
                  style={{
                    cursor: department.enabled ? "pointer" : "default",
                  }}
                >
                  <td onClick={(event) => event.stopPropagation()}>
                    <label className="dept-check-label">
                      <input
                        type="checkbox"
                        checked={department.enabled}
                        disabled={department.enabled && enabledCount <= 1}
                        onChange={() => onToggleDeptEnabled(department.id)}
                        className="no-print"
                      />
                      <span className="dept-row-title">{name}</span>
                    </label>
                  </td>
                  <td onClick={(event) => event.stopPropagation()}>
                    <div className="weight-cell">
                      <input
                        type="number"
                        min={5}
                        max={60}
                        step={5}
                        disabled={!department.enabled}
                        value={department.weight}
                        onChange={(event) =>
                          onDeptWeightChange(department.id, Number(event.target.value) || 10)
                        }
                        className="weight-num-input no-print"
                      />
                      <span className="weight-norm-note">
                        {summary ? `${summary.weightPct.toFixed(0)}%` : "—"}
                      </span>
                    </div>
                  </td>
                  {dimensionIds.map((dimensionId) => {
                    const score = summary ? summary.dimAvgs[dimensionId] : 0;
                    const palette = summary
                      ? getCellPalette(score)
                      : {
                          bg: "#f8fafc",
                          color: "#94a3b8",
                        };
                    return (
                      <td
                        key={dimensionId}
                        style={{
                          textAlign: "center",
                        }}
                      >
                        <span
                          className="heat-pill"
                          style={{
                            backgroundColor: palette.bg,
                            color: palette.color,
                          }}
                        >
                          {summary ? score.toFixed(1) : "—"}
                        </span>
                      </td>
                    );
                  })}
                  <td
                    style={{
                      textAlign: "right",
                      fontWeight: 800,
                    }}
                  >
                    {summary ? summary.weightedScore60.toFixed(1) : "—"}
                  </td>
                  <td>
                    {summary ? (
                      <span className={`stage-badge-mini ${summary.nominalStage.badgeClass}`}>
                        {localize(summary.nominalStage.shortLabel, lang)}
                      </span>
                    ) : (
                      "—"
                    )}
                  </td>
                  <td
                    style={{
                      textAlign: "center",
                    }}
                  >
                    {summary ? (
                      <span
                        className={`redline-count-chip ${summary.failedRedlineCount >= 2 ? "bad" : "ok"}`}
                      >
                        {summary.failedRedlineCount}
                        {"/6"}
                      </span>
                    ) : (
                      "—"
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <div
        style={{
          marginTop: 14,
        }}
      >
        {diagnosis.crossDeptAlerts.length > 0 ? (
          <div className="alert-stack">
            {diagnosis.crossDeptAlerts.map((alert) => (
              <div
                key={alert.id}
                className={`diag-box ${alert.severity === "danger" ? "diag-danger" : "diag-warning"}`}
              >
                <div className="diag-box-title">
                  <span>{alert.severity === "danger" ? "🚨" : "⚠️"}</span>
                  <span>{alert.title}</span>
                </div>
                <div>{alert.desc}</div>
              </div>
            ))}
          </div>
        ) : (
          <div className="diag-box diag-success">
            <div className="diag-box-title">
              <CircleCheck size={16} />
              <span>
                {lang === "zh"
                  ? "各部门演进节奏相对协同，未触发明显断层提示"
                  : "Balanced pace across enabled units"}
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
export { DepartmentTable };
