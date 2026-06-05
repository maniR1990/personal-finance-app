export interface LedgerDatePickerProps {
  value: Date | null;
  onChange: (date: Date | null) => void;
  /** Fired after Enter or successful blur parse. */
  onCommit?: (date: Date | null) => void;
  placeholder?: string;
  /** Year assumed for `dd/mm` without year (defaults to calendar month). */
  referenceYear?: number;
  min?: Date;
  max?: Date;
  disabled?: boolean;
  className?: string;
  inputClassName?: string;
  /** Alignment of the calendar popover relative to the trigger. Defaults to "start". */
  popoverAlign?: "start" | "end" | "center";
  /** Hide the calendar icon button (input-only mode). */
  hideCalendarButton?: boolean;
  "aria-label"?: string;
  id?: string;
}
