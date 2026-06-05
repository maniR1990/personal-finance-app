"use client";

import { useEffect, useId, useRef } from "react";
import type { CheckboxProps } from "./Checkbox.types";

function joinClasses(...parts: (string | false | undefined)[]): string {
  return parts.filter(Boolean).join(" ");
}

/**
 * Accessible checkbox with optional label and helper or error text.
 */
export function Checkbox({
  label,
  helperText,
  error = false,
  errorMessage,
  indeterminate = false,
  disabled,
  id: idProp,
  className,
  checked,
  defaultChecked,
  onChange,
  ...inputProps
}: CheckboxProps) {
  const generatedId = useId();
  const id = idProp ?? generatedId.replace(/:/g, "");
  const helperId = `${id}-helper`;
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (inputRef.current) {
      inputRef.current.indeterminate = indeterminate;
    }
  }, [indeterminate]);

  const showError = error && errorMessage != null && errorMessage !== "";
  const showHelper = !showError && helperText != null && helperText !== "";
  const describedBy = showError || showHelper ? helperId : undefined;

  return (
    <div
      className={joinClasses(
        "pf-checkbox",
        error && "pf-checkbox--error",
        disabled && "pf-checkbox--disabled",
        className,
      )}
    >
      <label className="pf-checkbox__label-wrap" htmlFor={id}>
        <input
          {...inputProps}
          ref={inputRef}
          id={id}
          type="checkbox"
          checked={checked}
          defaultChecked={defaultChecked}
          onChange={onChange}
          disabled={disabled}
          className="pf-checkbox__input"
          aria-invalid={error || undefined}
          aria-describedby={describedBy}
        />
        <span className="pf-checkbox__control" aria-hidden />
        {label != null && label !== "" ? (
          <span className="pf-checkbox__label">{label}</span>
        ) : null}
      </label>
      {showError ? (
        <span
          id={helperId}
          className="pf-checkbox__helper pf-checkbox__helper--error"
          role="alert"
        >
          {errorMessage}
        </span>
      ) : showHelper ? (
        <span id={helperId} className="pf-checkbox__helper">
          {helperText}
        </span>
      ) : null}
    </div>
  );
}
