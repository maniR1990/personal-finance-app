export interface SliderProps {
  min: number;
  max: number;
  value: number;
  onChange: (value: number) => void;
  step?: number;
  label?: string;
  /** Formatted string shown in the value box next to the track */
  valueDisplay?: string;
  id?: string;
  className?: string;
}
