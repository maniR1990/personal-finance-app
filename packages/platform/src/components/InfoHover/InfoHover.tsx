"use client";

import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type MouseEvent as ReactMouseEvent,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import { Icon } from "../Icon";
import { joinClasses } from "../../utils/joinClasses";

export interface InfoHoverProps {
  /** Shown in the floating panel */
  content: ReactNode;
  /** Accessible name for the trigger */
  label?: string;
  className?: string;
  /** Horizontal alignment of the panel relative to the trigger */
  align?: "start" | "end";
}

const CLOSE_MS = 140;

function subscribeCoarseOrNoHover(cb: () => void) {
  if (typeof window === "undefined") {
    return () => {};
  }
  const mq = window.matchMedia("(hover: none), (pointer: coarse)");
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
}

function getCoarseOrNoHover() {
  if (typeof window === "undefined") {
    return false;
  }
  return window.matchMedia("(hover: none), (pointer: coarse)").matches;
}

function useTouchStyleHintOpen() {
  return useSyncExternalStore(
    subscribeCoarseOrNoHover,
    getCoarseOrNoHover,
    () => false,
  );
}

/**
 * Compact “i” control that reveals `content` on hover (and on focus for keyboard users).
 * On coarse / no-hover pointers, tap toggles the panel until you tap outside.
 * Content is portaled so it is not clipped by `overflow: hidden` ancestors (e.g. data tables).
 */
export function InfoHover({
  content,
  label = "More information",
  className,
  align = "start",
}: InfoHoverProps) {
  const panelDomId = useId().replace(/:/g, "");
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const [hoverOpen, setHoverOpen] = useState(false);
  const [touchPinned, setTouchPinned] = useState(false);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const touchMode = useTouchStyleHintOpen();

  const clearTimer = useCallback(() => {
    if (closeTimer.current) {
      clearTimeout(closeTimer.current);
      closeTimer.current = null;
    }
  }, []);

  const scheduleHoverClose = useCallback(() => {
    clearTimer();
    closeTimer.current = setTimeout(() => {
      setHoverOpen(false);
    }, CLOSE_MS);
  }, [clearTimer]);

  const open = hoverOpen || touchPinned;

  const [pos, setPos] = useState({ top: 0, left: 0 });

  const updatePosition = useCallback(() => {
    const el = triggerRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const gap = 6;
    const panelW = Math.min(320, window.innerWidth - 16);
    let left = align === "end" ? r.right - panelW : r.left;
    left = Math.max(8, Math.min(left, window.innerWidth - panelW - 8));
    let top = r.bottom + gap;
    const maxPanelH = Math.min(280, window.innerHeight * 0.45);
    if (top + maxPanelH > window.innerHeight - 8) {
      top = Math.max(8, r.top - gap - maxPanelH);
    }
    setPos({ top, left });
  }, [align]);

  useLayoutEffect(() => {
    if (!open) return;
    updatePosition();
  }, [open, updatePosition]);

  useEffect(() => {
    if (!open) return;
    const onScrollOrResize = () => updatePosition();
    window.addEventListener("scroll", onScrollOrResize, true);
    window.addEventListener("resize", onScrollOrResize);
    return () => {
      window.removeEventListener("scroll", onScrollOrResize, true);
      window.removeEventListener("resize", onScrollOrResize);
    };
  }, [open, updatePosition]);

  useEffect(() => {
    if (!touchPinned) return;
    const onDocDown = (event: globalThis.MouseEvent) => {
      const t = event.target as Node;
      if (triggerRef.current?.contains(t) || panelRef.current?.contains(t)) {
        return;
      }
      setTouchPinned(false);
      setHoverOpen(false);
    };
    document.addEventListener("mousedown", onDocDown);
    return () => document.removeEventListener("mousedown", onDocDown);
  }, [touchPinned]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setTouchPinned(false);
        setHoverOpen(false);
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  const showHover = useCallback(() => {
    clearTimer();
    setHoverOpen(true);
  }, [clearTimer]);

  const onTriggerClick = (event: ReactMouseEvent<HTMLButtonElement>) => {
    if (!touchMode) return;
    event.preventDefault();
    setTouchPinned((p) => {
      const next = !p;
      setHoverOpen(next);
      return next;
    });
  };

  const panel =
    open && typeof document !== "undefined"
      ? createPortal(
          <div
            ref={panelRef}
            id={`${panelDomId}-panel`}
            className="pf-info-hover__panel"
            style={{
              position: "fixed",
              top: pos.top,
              left: pos.left,
              width: Math.min(320, window.innerWidth - 16),
            }}
            aria-hidden="true"
            onPointerEnter={touchMode ? undefined : showHover}
            onPointerLeave={touchMode ? undefined : scheduleHoverClose}
          >
            <div className="pf-info-hover__panel-inner">{content}</div>
          </div>,
          document.body,
        )
      : null;

  return (
    <span className={joinClasses("pf-info-hover", className)}>
      <button
        ref={triggerRef}
        type="button"
        className="pf-info-hover__trigger"
        aria-label={label}
        aria-expanded={open}
        aria-controls={`${panelDomId}-panel`}
        onPointerEnter={
          touchMode
            ? undefined
            : () => {
                showHover();
              }
        }
        onPointerLeave={touchMode ? undefined : scheduleHoverClose}
        onFocus={touchMode ? undefined : showHover}
        onBlur={touchMode ? undefined : scheduleHoverClose}
        onClick={onTriggerClick}
      >
        <Icon name="info" size="sm" aria-hidden />
      </button>
      {panel}
    </span>
  );
}
