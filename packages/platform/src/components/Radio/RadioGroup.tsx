"use client";

import { useId, useState } from "react";
import { joinClasses } from "../../utils/joinClasses";
import { RadioGroupContext } from "./RadioContext";
import type { RadioGroupProps } from "./Radio.types";

export function RadioGroup({
  children,
  className,
  label,
  helperText,
  error = false,
  errorMessage,
  value: valueProp,
  defaultValue,
  onValueChange,
  name: nameProp,
  disabled,
  orientation = "vertical",
  id: idProp,
}: RadioGroupProps) {
  const generatedId = useId();
  const id = idProp ?? generatedId.replace(/:/g, "");
  const name = nameProp ?? `${id}-radio`;
  const [uncontrolled, setUncontrolled] = useState(defaultValue ?? "");
  const isControlled = valueProp !== undefined;
  const value = isControlled ? valueProp : uncontrolled;

  const showError = error && errorMessage != null && errorMessage !== "";
  const showHelper = !showError && helperText != null && helperText !== "";
  const describedBy = showError || showHelper ? `${id}-helper` : undefined;

  const handleChange = (next: string) => {
    if (!isControlled) {
      setUncontrolled(next);
    }
    onValueChange?.(next);
  };

  return (
    <fieldset
      id={id}
      disabled={disabled}
      aria-describedby={describedBy}
      aria-invalid={error || undefined}
      className={joinClasses(
        "pf-radio-group",
        orientation === "horizontal" && "pf-radio-group--horizontal",
        error && "pf-radio-group--error",
        className,
      )}
    >
      {label != null && label !== "" ? (
        <legend className="pf-radio-group__legend">{label}</legend>
      ) : null}
      <RadioGroupContext.Provider
        value={{
          name,
          value,
          defaultValue,
          disabled,
          onChange: handleChange,
        }}
      >
        {children}
      </RadioGroupContext.Provider>
      {showError ? (
        <span
          id={`${id}-helper`}
          className="pf-radio-group__helper pf-radio-group__helper--error"
          role="alert"
        >
          {errorMessage}
        </span>
      ) : showHelper ? (
        <span id={`${id}-helper`} className="pf-radio-group__helper">
          {helperText}
        </span>
      ) : null}
    </fieldset>
  );
}
