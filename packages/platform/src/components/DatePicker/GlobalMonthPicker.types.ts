export interface GlobalMonthPickerProps {
  /** First day of the selected month. */
  value: Date;
  onChange: (month: Date) => void;
  /** Emits API plan id (`May-2026`) when month changes. */
  onPlanMonthChange?: (planMonthYear: string) => void;
  minYear?: number;
  maxYear?: number;
  disabled?: boolean;
  className?: string;
  /** Button label override; defaults to long month + year. */
  label?: string;
  locale?: string;
}
