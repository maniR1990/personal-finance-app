export type FloatingAlign = "start" | "end" | "center";
export type FloatingSide = "top" | "bottom";

export function positionFloating(
  trigger: HTMLElement,
  floating: HTMLElement,
  options: {
    align?: FloatingAlign;
    side?: FloatingSide;
    offset?: number;
  } = {},
): { top: number; left: number } {
  const { align = "start", side = "bottom", offset = 4 } = options;
  const triggerRect = trigger.getBoundingClientRect();
  const floatingRect = floating.getBoundingClientRect();

  let top =
    side === "bottom"
      ? triggerRect.bottom + offset
      : triggerRect.top - floatingRect.height - offset;

  let left = triggerRect.left;
  if (align === "end") {
    left = triggerRect.right - floatingRect.width;
  } else if (align === "center") {
    left = triggerRect.left + (triggerRect.width - floatingRect.width) / 2;
  }

  const margin = 8;
  left = Math.max(
    margin,
    Math.min(left, window.innerWidth - floatingRect.width - margin),
  );
  top = Math.max(
    margin,
    Math.min(top, window.innerHeight - floatingRect.height - margin),
  );

  return { top, left };
}
