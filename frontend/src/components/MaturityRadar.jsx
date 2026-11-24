import * as React from "react";

/** 四维诊断雷达图，支持部门叠加和分数变动动画。 */
const CENTER_X = 200;
const CENTER_Y = 156;
const RADIUS = 94;
const RADAR_DIMENSIONS = ["tech", "data", "usecase", "gov"];
function getRadarColor(score) {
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
function getRadarPoint(axisIndex, score) {
  const axisAngles = [-Math.PI / 2, 0, Math.PI / 2, Math.PI];
  const distance = (Math.max(0, Math.min(5, score)) / 5) * RADIUS;
  const angle = axisAngles[axisIndex];
  return [
    Number((CENTER_X + distance * Math.cos(angle)).toFixed(2)),
    Number((CENTER_Y + distance * Math.sin(angle)).toFixed(2)),
  ];
}
function getRadarPolygon(scores) {
  return scores.map((score, index) => getRadarPoint(index, score).join(",")).join(" ");
}
const MaturityRadar = ({ currentVals, overlayVals, overlayLabel, lang, labels }) => {
  const initialScores = RADAR_DIMENSIONS.map((dimension) => currentVals[dimension]);
  const [animatedScores, setAnimatedScores] = React.useState(initialScores);
  const latestScores = React.useRef(initialScores);
  React.useEffect(() => {
    const startScores = [...latestScores.current];
    const targetScores = RADAR_DIMENSIONS.map((dimension) => currentVals[dimension]);
    const duration = 240;
    const startTime = performance.now();
    let animationFrame = 0;
    const animate = (time) => {
      const progress = Math.min(1, (time - startTime) / duration);
      const easedProgress = 1 - Math.pow(1 - progress, 3);
      const currentScores = startScores.map(
        (score, index) => score + (targetScores[index] - score) * easedProgress,
      );
      latestScores.current = currentScores;
      setAnimatedScores(currentScores);
      progress < 1 && (animationFrame = requestAnimationFrame(animate));
    };
    animationFrame = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animationFrame);
  }, [currentVals.tech, currentVals.data, currentVals.usecase, currentVals.gov]);
  const axisLabels = [
    {
      key: "tech",
      label: labels.tech,
      tx: 200,
      ty: 32,
      anchor: "middle",
    },
    {
      key: "data",
      label: labels.data,
      tx: 308,
      ty: 152,
      anchor: "start",
    },
    {
      key: "usecase",
      label: labels.usecase,
      tx: 200,
      ty: 278,
      anchor: "middle",
    },
    {
      key: "gov",
      label: labels.gov,
      tx: 92,
      ty: 152,
      anchor: "end",
    },
  ];
  const ringScores = getRadarPolygon([3, 3, 3, 3]);
  const overlayScores = overlayVals
    ? RADAR_DIMENSIONS.map((dimension) => overlayVals[dimension])
    : null;
  const copy = lang === "zh" ? " 分" : "";
  return (
    <div className="radar-wrap">
      <svg className="radar-svg" viewBox="0 0 400 312" role="img" aria-label="4D Maturity Radar">
        {[5, 4, 3, 2, 1].map((score) => (
          <polygon
            key={score}
            points={getRadarPolygon([score, score, score, score])}
            fill={score % 2 === 1 ? "#f8fafc" : "#ffffff"}
            stroke="#e2e8f0"
            strokeWidth="1"
          />
        ))}
        {[0, 1, 2, 3].map((index) => {
          const [endX, endY] = getRadarPoint(index, 5);
          return (
            <line
              key={index}
              x1={CENTER_X}
              y1={CENTER_Y}
              x2={endX}
              y2={endY}
              stroke="#cbd5e1"
              strokeWidth="1"
            />
          );
        })}
        {[1, 2, 3, 4, 5].map((score) => {
          const [, positionY] = getRadarPoint(0, score);
          return (
            <text
              key={score}
              x={CENTER_X + 6}
              y={positionY + 4}
              fontSize="10"
              fill="#94a3b8"
              fontWeight="600"
            >
              {score}
            </text>
          );
        })}
        <polygon
          points={ringScores}
          fill="none"
          stroke="#d97706"
          strokeWidth="1.7"
          strokeDasharray="5,4"
        />
        {overlayScores && (
          <polygon
            points={getRadarPolygon(overlayScores)}
            fill="rgba(124, 58, 237, 0.10)"
            stroke="#7c3aed"
            strokeWidth="2"
            strokeDasharray="6,3"
          />
        )}
        <polygon
          points={getRadarPolygon(animatedScores)}
          fill="rgba(13, 148, 136, 0.18)"
          stroke="#0f766e"
          strokeWidth="2.6"
          strokeLinejoin="round"
        />
        {animatedScores.map((score, index) => {
          const [pointX, pointY] = getRadarPoint(index, score);
          return (
            <circle
              key={index}
              cx={pointX}
              cy={pointY}
              r="5.2"
              fill="#ffffff"
              stroke={getRadarColor(initialScores[index])}
              strokeWidth="2.6"
            />
          );
        })}
        {axisLabels.map((axis, index) => {
          const score = initialScores[index];
          return (
            <g key={axis.key}>
              <text
                x={axis.tx}
                y={axis.ty}
                textAnchor={axis.anchor}
                fontSize="12"
                fontWeight="700"
                fill="#0f172a"
              >
                {axis.label}
              </text>
              <text
                x={axis.tx}
                y={axis.ty + 16}
                textAnchor={axis.anchor}
                fontSize="11.5"
                fontWeight="800"
                fill={getRadarColor(score)}
              >
                {score.toFixed(1)}
                {copy}
              </text>
            </g>
          );
        })}
      </svg>
      <div className="radar-legend">
        <span className="legend-item">
          <span className="legend-swatch-solid" />
          {labels.legendCurrent}
        </span>
        <span className="legend-item">
          <span className="legend-swatch-dashed" />
          {labels.legendL3}
        </span>
        {overlayVals && (
          <span className="legend-item">
            <span className="legend-swatch-dept" />
            {overlayLabel || labels.legendDept}
          </span>
        )}
      </div>
    </div>
  );
};
export { MaturityRadar };
