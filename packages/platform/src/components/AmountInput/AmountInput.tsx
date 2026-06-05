"use client";

import { useId } from "react";
import type { AmountInputProps } from "./AmountInput.types";

function cx(...parts: (string | false | undefined)[]): string {
  return parts.filter(Boolean).join(" ");
}

export function AmountInput({
  currency = "₹",
  label,
  helperText,
  error = false,
  errorMessage,
  disabled,
  fullWidth,
  id: idProp,
  className,
  inputClassName,
  ...inputProps
}: AmountInputProps) {
  const generatedId = useId();
  const id = idProp ?? generatedId.replace(/:/g, "");
  const helperId = `${id}-helper`;

  const showError = error && errorMessage != null && errorMessage !== "";
  const showHelper = !showError && helperText != null && helperText !== "";
  const describedBy = showError || showHelper ? helperId : undefined;

  return (
    <div
      className={cx(
        "pf-amount-field",
        fullWidth && "pf-amount-field--full-width",
        error && "pf-amount-field--error",
        className,
      )}
    >
      {label != null && label !== "" && (
        <label className="pf-amount-field__label" htmlFor={id}>
          {label}
        </label>
      )}
      <div className="pf-amount-field__wrap">
        <span className="pf-amount-field__currency" aria-hidden="true">
          {currency}
        </span>
        <input
          {...inputProps}
          id={id}
          type="number"
          disabled={disabled}
          className={cx("pf-amount-field__input", inputClassName)}
          aria-invalid={error || undefined}
          aria-describedby={describedBy}
        />
      </div>
      {showError ? (
        <span
          id={helperId}
          className="pf-amount-field__helper pf-amount-field__helper--error"
          role="alert"
        >
          {errorMessage}
        </span>
      ) : showHelper ? (
        <span id={helperId} className="pf-amount-field__helper">
          {helperText}
        </span>
      ) : null}
    </div>
  );
}
