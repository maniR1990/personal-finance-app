"use client";

import { createContext, useContext } from "react";

export type RadioGroupContextValue = {
  name: string;
  value?: string;
  defaultValue?: string;
  disabled?: boolean;
  onChange: (value: string) => void;
};

export const RadioGroupContext = createContext<RadioGroupContextValue | null>(
  null,
);

export function useRadioGroup(): RadioGroupContextValue {
  const ctx = useContext(RadioGroupContext);
  if (ctx == null) {
    throw new Error("Radio must be used within RadioGroup");
  }
  return ctx;
}
