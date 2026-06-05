"use client";

import { components } from "react-select";
import type { InputProps, SingleValueProps } from "react-select";
import type { SelectOption } from "./types";

export function SingleValuePill({ children, innerProps }: SingleValueProps<SelectOption>) {
  return (
    <div
      {...innerProps}
      style={{ gridArea: "1/1/2/3", display: "flex", alignItems: "center", overflow: "hidden", minWidth: 0 }}
    >
      <span className="pf-tld-sel__value-pill">{children}</span>
    </div>
  );
}

export function HideWhenFilledInput(props: InputProps<SelectOption>) {
  if (props.hasValue) return null;
  return <components.Input {...props} />;
}
