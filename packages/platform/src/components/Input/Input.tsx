import { useId } from "react";
import type { InputProps } from "./Input.types";

function joinClasses(...parts: (string | false | undefined)[]): string {
  return parts.filter(Boolean).join(" ");
}

/**
 * Accessible text field: optional label, input, helper or error text.
 */
export function Input({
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
}: InputProps) {
  const generatedId = useId();
  const id = idProp ?? generatedId.replace(/:/g, "");
  const helperId = `${id}-helper`;

  const showError = error && errorMessage != null && errorMessage !== "";
  const showHelper = !showError && helperText != null && helperText !== "";
  const describedBy = showError || showHelper ? helperId : undefined;

  return (
    <div
      className={joinClasses(
        "pf-text-field",
        fullWidth && "pf-text-field--full-width",
        error && "pf-text-field--error",
        className,
      )}
    >
      {label != null && label !== "" ? (
        <label className="pf-text-field__label" htmlFor={id}>
          {label}
        </label>
      ) : null}
      <input
        {...inputProps}
        id={id}
        disabled={disabled}
        className={joinClasses("pf-text-field__input", inputClassName)}
        aria-invalid={error || undefined}
        aria-describedby={describedBy}
      />
      {showError ? (
        <span
          id={helperId}
          className="pf-text-field__helper pf-text-field__helper--error"
          role="alert"
        >
          {errorMessage}
        </span>
      ) : showHelper ? (
        <span id={helperId} className="pf-text-field__helper">
          {helperText}
        </span>
      ) : null}
    </div>
  );
}

/** Alias for {@link Input}. */
export const TextField = Input;
