import { useId } from "react";
import { joinClasses } from "../../utils/joinClasses";
import { useRadioGroup } from "./RadioContext";
import type { RadioProps } from "./Radio.types";

export function Radio({
  value,
  label,
  className,
  disabled: disabledProp,
  id: idProp,
  onChange,
  ...rest
}: RadioProps) {
  const group = useRadioGroup();
  const generatedId = useId();
  const id = idProp ?? `${generatedId.replace(/:/g, "")}-${value}`;
  const disabled = disabledProp ?? group.disabled;
  const checked = group.value === value;

  return (
    <div
      className={joinClasses(
        "pf-radio",
        disabled && "pf-radio--disabled",
        className,
      )}
    >
      <label className="pf-radio__label-wrap" htmlFor={id}>
        <input
          {...rest}
          id={id}
          type="radio"
          name={group.name}
          value={value}
          checked={checked}
          disabled={disabled}
          className="pf-radio__input"
          onChange={(e) => {
            group.onChange(value);
            onChange?.(e);
          }}
        />
        <span className="pf-radio__control" aria-hidden />
        {label != null && label !== "" ? (
          <span className="pf-radio__label">{label}</span>
        ) : null}
      </label>
    </div>
  );
}
