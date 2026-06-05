"use client";

import {
  cloneElement,
  isValidElement,
  useCallback,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type HTMLAttributes,
  type MouseEvent,
  type MutableRefObject,
  type ReactElement,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import { useClickOutside } from "../../hooks/useClickOutside";
import { useEscapeKey } from "../../hooks/useEscapeKey";
import { positionFloating } from "../../utils/positionFloating";
import { joinClasses } from "../../utils/joinClasses";
import { DropdownMenuContext, useDropdownMenu } from "./DropdownMenuContext";
import type {
  DropdownMenuContentProps,
  DropdownMenuItemProps,
  DropdownMenuProps,
  DropdownMenuTriggerProps,
} from "./DropdownMenu.types";

export function DropdownMenu({
  children,
  open: openProp,
  defaultOpen = false,
  onOpenChange,
}: DropdownMenuProps) {
  const [uncontrolledOpen, setUncontrolledOpen] = useState(defaultOpen);
  const isControlled = openProp !== undefined;
  const open = isControlled ? openProp : uncontrolledOpen;
  const triggerRef = useRef<HTMLElement>(null);
  const menuId = useId().replace(/:/g, "");

  const setOpen = useCallback(
    (next: boolean) => {
      if (!isControlled) {
        setUncontrolledOpen(next);
      }
      onOpenChange?.(next);
    },
    [isControlled, onOpenChange],
  );

  return (
    <DropdownMenuContext.Provider
      value={{ open, setOpen, menuId, triggerRef }}
    >
      {children}
    </DropdownMenuContext.Provider>
  );
}

export function DropdownMenuTrigger({
  children,
  asChild = true,
  disabled,
  className,
}: DropdownMenuTriggerProps) {
  const { open, setOpen, menuId, triggerRef } = useDropdownMenu();

  if (!isValidElement(children)) {
    throw new Error("DropdownMenuTrigger requires a single React element child");
  }

  const child = children as ReactElement<{
    ref?: React.Ref<HTMLElement>;
    onClick?: (event: MouseEvent) => void;
    className?: string;
    disabled?: boolean;
  }>;

  const toggle = (event: MouseEvent) => {
    if (disabled) return;
    child.props.onClick?.(event);
    if (!event.defaultPrevented) {
      setOpen(!open);
    }
  };

  const mergedRef = (node: HTMLElement | null) => {
    triggerRef.current = node;
    const { ref } = child;
    if (typeof ref === "function") {
      ref(node);
    } else if (ref != null && typeof ref === "object" && "current" in ref) {
      (ref as MutableRefObject<HTMLElement | null>).current = node;
    }
  };

  const props = {
    ref: mergedRef,
    type: asChild ? undefined : ("button" as const),
    className: joinClasses(child.props.className, className),
    disabled: disabled ?? child.props.disabled,
    "aria-haspopup": "menu" as const,
    "aria-expanded": open,
    "aria-controls": open ? menuId : undefined,
    onClick: toggle,
  };

  return asChild ? cloneElement(child, props) : cloneElement(child, props);
}

export function DropdownMenuContent({
  children,
  className,
  align = "start",
  side = "bottom",
  sideOffset = 4,
  style,
  ...rest
}: DropdownMenuContentProps) {
  const { open, setOpen, menuId, triggerRef } = useDropdownMenu();
  const contentRef = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState({ top: 0, left: 0 });

  const updatePosition = useCallback(() => {
    if (triggerRef.current == null || contentRef.current == null) return;
    setPosition(
      positionFloating(triggerRef.current, contentRef.current, {
        align,
        side,
        offset: sideOffset,
      }),
    );
  }, [align, side, sideOffset, triggerRef]);

  useLayoutEffect(() => {
    if (!open || triggerRef.current == null || contentRef.current == null) {
      return;
    }
    updatePosition();
    const frame = requestAnimationFrame(updatePosition);

    const observer =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(updatePosition)
        : null;
    observer?.observe(contentRef.current);
    if (triggerRef.current) observer?.observe(triggerRef.current);

    return () => {
      cancelAnimationFrame(frame);
      observer?.disconnect();
    };
  }, [open, updatePosition, triggerRef]);

  useClickOutside([triggerRef, contentRef], () => setOpen(false), open);
  useEscapeKey(() => setOpen(false), open);

  if (!open || typeof document === "undefined") {
    return null;
  }

  return createPortal(
    <div
      {...rest}
      ref={contentRef}
      id={menuId}
      role="menu"
      data-open="true"
      className={joinClasses("pf-dropdown-menu__content", className)}
      style={{
        position: "fixed",
        top: position.top,
        left: position.left,
        ...style,
      }}
    >
      {children}
    </div>,
    document.body,
  );
}

export function DropdownMenuItem({
  children,
  className,
  disabled,
  destructive,
  onSelect,
  onClick,
  ...rest
}: DropdownMenuItemProps) {
  const { setOpen } = useDropdownMenu();

  return (
    <button
      {...rest}
      type="button"
      role="menuitem"
      disabled={disabled}
      className={joinClasses(
        "pf-dropdown-menu__item",
        destructive && "pf-dropdown-menu__item--destructive",
        className,
      )}
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented && !disabled) {
          onSelect?.();
          setOpen(false);
        }
      }}
    >
      {children}
    </button>
  );
}

export function DropdownMenuLabel({
  className,
  children,
  ...rest
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      {...rest}
      role="presentation"
      className={joinClasses("pf-dropdown-menu__label", className)}
    >
      {children}
    </div>
  );
}

export function DropdownMenuSeparator({
  className,
  ...rest
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      {...rest}
      role="separator"
      className={joinClasses("pf-dropdown-menu__separator", className)}
    />
  );
}

/** @deprecated Portal is built into DropdownMenuContent */
export function DropdownMenuPortal({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}

export function DropdownMenuGroup({
  children,
  className,
  ...rest
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div {...rest} role="group" className={className}>
      {children}
    </div>
  );
}
