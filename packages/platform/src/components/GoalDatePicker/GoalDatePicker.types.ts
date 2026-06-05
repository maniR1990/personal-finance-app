export interface GoalDatePreset {
  label: string;
  /** Number of months from today. -1 signals "custom" (open the scroller). */
  months: number;
}

export interface GoalDatePickerProps {
  /** Selected value as "YYYY-MM" string, or empty string when unset. */
  value: string;
  onChange: (value: string) => void;
  presets?: GoalDatePreset[];
  /** Earliest selectable year in the custom scroller. Defaults to current year. */
  minYear?: number;
  /** Latest selectable year. Defaults to current year + 10. */
  maxYear?: number;
}
