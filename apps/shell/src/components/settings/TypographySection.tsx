"use client";

import { FONT_OPTIONS, FONT_SIZE_OPTIONS } from "../../lib/settings-config";
import type { PfFont, PfFontSize } from "../../providers/SettingsProvider";

type Props = {
  font: PfFont;
  setFont: (f: PfFont) => void;
  fontSize: PfFontSize;
  setFontSize: (s: PfFontSize) => void;
};

export function TypographySection({ font, setFont, fontSize, setFontSize }: Props) {
  return (
    <>
      <section className="pf-settings-section">
        <h2 className="pf-settings-section__title">Typography</h2>
        <div className="pf-settings-card">
          <div className="pf-settings-card__heading">
            <h3 className="pf-settings-card__label">Font Family</h3>
            <p className="pf-settings-card__desc">
              Changes all text in the app — click a card to preview live
            </p>
          </div>
          <div className="pf-font-grid">
            {FONT_OPTIONS.map((f) => (
              <button
                key={f.id}
                type="button"
                aria-pressed={font === f.id}
                onClick={() => setFont(f.id)}
                className={`pf-font-option${font === f.id ? " pf-font-option--active" : ""}`}
              >
                <span className="pf-font-option__name" style={{ fontFamily: f.cssVar }}>
                  {f.name}
                </span>
                <span className="pf-font-option__sample" style={{ fontFamily: f.cssVar }}>
                  {f.sample}
                </span>
                <span className="pf-font-option__tag">{f.tag}</span>
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="pf-settings-section">
        <h2 className="pf-settings-section__title">Font Size</h2>
        <div className="pf-settings-card">
          <div className="pf-settings-card__heading">
            <h3 className="pf-settings-card__label">Text Size</h3>
            <p className="pf-settings-card__desc">
              Scales all text across the app — takes effect immediately
            </p>
          </div>
          <div className="pf-size-grid">
            {FONT_SIZE_OPTIONS.map((s) => (
              <button
                key={s.id}
                type="button"
                aria-pressed={fontSize === s.id}
                onClick={() => setFontSize(s.id)}
                className={`pf-size-option${fontSize === s.id ? " pf-size-option--active" : ""}`}
              >
                <span className="pf-size-option__sample" style={{ fontSize: s.px }}>Aa</span>
                <span className="pf-size-option__label">{s.label}</span>
                <span className="pf-size-option__px">{s.px}</span>
                <span className="pf-size-option__desc">{s.desc}</span>
              </button>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
