import { BookMarked, FlaskConical, ShieldAlert } from "lucide-react";
import { FeatureIcon } from "./FeatureIcon.jsx";
import { disclaimerNotices, methodologySources } from "../content/references.js";
import { demoProfiles } from "../content/samples.js";
import { localize, translations } from "../content/translations.js";

/** 演示预设、方法论和免责声明。 */
const WorkbenchFooter = ({ lang, activePresetId, onLoadDemoPreset }) => {
  const copy = translations[lang];
  const selectableProfiles = demoProfiles.filter((profile) => profile.id !== "reset_l1");
  return (
    <footer className="site-bottom-zone">
      <details className="demo-drawer no-print">
        <summary className="demo-drawer-summary">
          <span className="demo-drawer-title">
            <FlaskConical size={16} />
            <span>{copy.demoDrawerSummary}</span>
          </span>
        </summary>
        <div className="demo-drawer-body">
          <p className="demo-drawer-desc">{copy.demoDrawerDesc}</p>
          <div className="demo-preset-chips">
            {selectableProfiles.map((profile) => (
              <button
                key={profile.id}
                type="button"
                className={`demo-chip-btn ${activePresetId === profile.id ? "active" : ""}`}
                onClick={() => onLoadDemoPreset(profile.id)}
              >
                {localize(profile.label, lang)}
              </button>
            ))}
          </div>
        </div>
      </details>
      <section className="methodology-card" aria-labelledby="methodologyHeading">
        <div className="footer-block-head">
          <div className="footer-icon-badge teal">
            <BookMarked size={18} />
          </div>
          <div>
            <h2 id="methodologyHeading" className="footer-block-title">
              {copy.methodologyTitle}
            </h2>
            <p className="footer-block-intro">{copy.methodologyIntro}</p>
          </div>
        </div>
        <div className="methodology-grid">
          {methodologySources.map((source, index) => (
            <div key={index} className="method-ref-item">
              <div className="method-ref-org">{localize(source.org, lang)}</div>
              <div className="method-ref-works">{source.works}</div>
              <div className="method-ref-desc">{localize(source.contribution, lang)}</div>
            </div>
          ))}
        </div>
        <p className="methodology-ip-note">{copy.methodologyIpNote}</p>
      </section>
      <section className="compliance-card" aria-labelledby="complianceHeading">
        <div className="footer-block-head">
          <div className="footer-icon-badge slate">
            <ShieldAlert size={18} />
          </div>
          <div>
            <h2 id="complianceHeading" className="footer-block-title">
              {copy.complianceSectionTitle}
            </h2>
          </div>
        </div>
        <div className="compliance-clauses-grid">
          {disclaimerNotices.map((notice, index) => (
            <div key={index} className="compliance-clause-item">
              <div className="clause-title">
                <FeatureIcon name={notice.iconKey} size={15} className="clause-icon" />
                <span>{localize(notice.title, lang)}</span>
              </div>
              <p className="clause-body">{localize(notice.body, lang)}</p>
            </div>
          ))}
        </div>
      </section>
    </footer>
  );
};
export { WorkbenchFooter };
