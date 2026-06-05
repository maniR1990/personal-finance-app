import { useId } from "react";
import { Icon } from "../Icon";
import type { SelectProps } from "./Select.types";

function joinClasses(...parts: (string | false | undefined)[]): string {
  return parts.filter(Boolean).join(" ");
}

/**
 * Accessible native select with optional label, placeholder, and helper or error text.
 */
export function Select({
  label,
  helperText,
  error = false,
  errorMessage,
  disabled,
  fullWidth,
  placeholder,
  options,
  children,
  id: idProp,
  className,
  value,
  defaultValue,
  onChange,
  name,
  ...selectProps
}: SelectProps) {
  const generatedId = useId();
  const id = idProp ?? generatedId.replace(/:/g, "");
  const helperId = `${id}-helper`;

  const showError = error && errorMessage != null && errorMessage !== "";
  const showHelper = !showError && helperText != null && helperText !== "";
  const describedBy = showError || showHelper ? helperId : undefined;

  const optionElements =
    options != null && options.length > 0
      ? options.map((opt) => (
          <option key={opt.value} value={opt.value} disabled={opt.disabled}>
            {opt.label}
          </option>
        ))
      : children;

  return (
    <div
      className={joinClasses(
        "pf-select",
        fullWidth && "pf-select--full-width",
        error && "pf-select--error",
        className,
      )}
    >
      {label != null && label !== "" ? (
        <label className="pf-select__label" htmlFor={id}>
          {label}
        </label>
      ) : null}
      <div className="pf-select__wrapper">
        <select
          {...selectProps}
          id={id}
          name={name}
          disabled={disabled}
          value={value}
          defaultValue={defaultValue}
          onChange={onChange}
          className="pf-select__control"
          aria-invalid={error || undefined}
          aria-describedby={describedBy}
        >
          {placeholder != null && placeholder !== "" ? (
            <option value="">{placeholder}</option>
          ) : null}
          {optionElements}
        </select>
        <span className="pf-select__chevron" aria-hidden>
          <Icon name="caretDown" size="sm" />
        </span>
      </div>
      {showError ? (
        <span
          id={helperId}
          className="pf-select__helper pf-select__helper--error"
          role="alert"
        >
          {errorMessage}
        </span>
      ) : showHelper ? (
        <span id={helperId} className="pf-select__helper">
          {helperText}
        </span>
      ) : null}
    </div>
  );
}
