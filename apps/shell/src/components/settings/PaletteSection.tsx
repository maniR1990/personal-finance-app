"use client";

import { PALETTE_OPTIONS } from "../../lib/settings-config";
import type { PfTheme } from "../../providers/SettingsProvider";

type Props = { theme: PfTheme; setTheme: (t: PfTheme) => void };

export function PaletteSection({ theme, setTheme }: Props) {
  return (
    <section className="pf-settings-section">
      <h2 className="pf-settings-section__title">Color Palette</h2>
      <div className="pf-settings-card">
        <div className="pf-settings-card__heading">
          <h3 className="pf-settings-card__label">Theme</h3>
          <p className="pf-settings-card__desc">
            Applies instantly across the entire app and is saved for next visit
          </p>
        </div>
        <div className="pf-palette-grid">
          {PALETTE_OPTIONS.map((p) => {
            const active = theme === p.id;
            return (
              <button
                key={p.id}
                type="button"
                aria-pressed={active}
                onClick={() => setTheme(p.id)}
                className={`pf-palette-swatch${active ? " pf-palette-swatch--active" : ""}`}
              >
                <div className="pf-palette-swatch__preview" style={{ background: p.bg }}>
                  {active && <span className="pf-palette-swatch__check" aria-hidden>✓</span>}
                  <div className="pf-palette-swatch__card" style={{ background: p.surface }}>
                    <div className="pf-palette-swatch__bar" style={{ background: p.accent }} />
                    <span className="pf-palette-swatch__dot" style={{ background: p.success }} />
                    <span className="pf-palette-swatch__dot" style={{ background: p.error }} />
                  </div>
                </div>
                <div
                  className="pf-palette-swatch__meta"
                  style={{ background: p.bg, borderTop: `1px solid ${p.accent}22` }}
                >
                  <span className="pf-palette-swatch__name" style={{ color: p.text }}>{p.name}</span>
                  <span className="pf-palette-swatch__tag" style={{ color: p.accent }}>{p.tag}</span>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
