"use client";

import { NUMBER_FORMAT_OPTIONS } from "../../lib/settings-config";
import type { PfNumberFormat } from "../../providers/SettingsProvider";

type Props = { numberFormat: PfNumberFormat; setNumberFormat: (f: PfNumberFormat) => void };

export function NumberFormatSection({ numberFormat, setNumberFormat }: Props) {
  return (
    <section className="pf-settings-section">
      <h2 className="pf-settings-section__title">Localized Formatting</h2>
      <div className="pf-settings-card">
        <div className="pf-settings-card__heading">
          <h3 className="pf-settings-card__label">Numbering System</h3>
          <p className="pf-settings-card__desc">
            Controls how large amounts are formatted throughout the app
          </p>
        </div>
        <div className="pf-numfmt-grid">
          {NUMBER_FORMAT_OPTIONS.map((opt) => {
            const active = numberFormat === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => setNumberFormat(opt.id)}
                className={`pf-numfmt-option${active ? " pf-numfmt-option--active" : ""}`}
              >
                <span className="pf-numfmt-option__flag" aria-hidden>{opt.flag}</span>
                <span className="pf-numfmt-option__body">
                  <span className="pf-numfmt-option__label">{opt.label}</span>
                  <span className="pf-numfmt-option__subtitle">{opt.subtitle}</span>
                  <span className="pf-numfmt-option__example">{opt.example}</span>
                </span>
                <span
                  className={`pf-numfmt-option__radio${active ? " pf-numfmt-option__radio--checked" : ""}`}
                  aria-hidden
                />
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
