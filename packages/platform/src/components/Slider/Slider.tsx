"use client";

import { useId } from "react";
import type { SliderProps } from "./Slider.types";

export function Slider({
  min,
  max,
  value,
  onChange,
  step = 1,
  label,
  valueDisplay,
  id,
  className,
}: SliderProps) {
  const generatedId = useId();
  const inputId = id ?? (label ? `pf-slider-${label.toLowerCase().replace(/\s+/g, "-")}` : `pf-slider-${generatedId}`);
  const pct = max > min ? ((value - min) / (max - min)) * 100 : 0;

  return (
    <div className={`pf-slider${className ? ` ${className}` : ""}`}>
      {label && (
        <label htmlFor={inputId} className="pf-slider__label">
          {label}
        </label>
      )}
      <div className="pf-slider__row">
        <div className="pf-slider__track-wrap">
          <div className="pf-slider__fill" style={{ width: `${pct}%` }} />
          <input
            type="range"
            id={inputId}
            className="pf-slider__input"
            min={min}
            max={max}
            value={value}
            step={step}
            onChange={(e) => onChange(Number(e.target.value))}
          />
        </div>
        {valueDisplay !== undefined && (
          <output htmlFor={inputId} className="pf-slider__value">
            {valueDisplay}
          </output>
        )}
      </div>
    </div>
  );
}
