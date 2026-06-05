"use client";

import {
  cloneElement,
  isValidElement,
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type HTMLAttributes,
  type MouseEvent,
  type MutableRefObject,
  type ReactElement,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import { useEscapeKey } from "../../hooks/useEscapeKey";
import { useFocusTrap } from "../../hooks/useFocusTrap";
import { Icon } from "../Icon";
import { InfoHover } from "../InfoHover";
import { joinClasses } from "../../utils/joinClasses";
import { DialogContext, useDialog } from "./DialogContext";
import type {
  DialogContentProps,
  DialogDescriptionProps,
  DialogProps,
  DialogTriggerProps,
} from "./Dialog.types";

export function Dialog({
  children,
  open: openProp,
  defaultOpen = false,
  onOpenChange,
}: DialogProps) {
  const [uncontrolledOpen, setUncontrolledOpen] = useState(defaultOpen);
  const isControlled = openProp !== undefined;
  const open = isControlled ? openProp : uncontrolledOpen;
  const baseId = useId().replace(/:/g, "");
  const [titleId, setTitleId] = useState(`${baseId}-title`);
  const [descriptionId, setDescriptionId] = useState(`${baseId}-description`);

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
    <DialogContext.Provider
      value={{
        open,
        setOpen,
        titleId,
        descriptionId,
        setTitleId,
        setDescriptionId,
      }}
    >
      {children}
    </DialogContext.Provider>
  );
}

export function DialogTrigger({
  children,
  asChild = true,
  className,
}: DialogTriggerProps) {
  const { open, setOpen } = useDialog();

  if (!isValidElement(children)) {
    throw new Error("DialogTrigger requires a single React element child");
  }

  const child = children as ReactElement<{
    ref?: React.Ref<HTMLElement>;
    onClick?: (event: MouseEvent) => void;
    className?: string;
  }>;

  return cloneElement(child, {
    className: joinClasses(child.props.className, className),
    "aria-haspopup": "dialog",
    "aria-expanded": open,
    onClick: (event: MouseEvent) => {
      child.props.onClick?.(event);
      if (!event.defaultPrevented) {
        setOpen(true);
      }
    },
  });
}

export function DialogClose({
  children,
  className,
  ...rest
}: HTMLAttributes<HTMLButtonElement>) {
  const { setOpen } = useDialog();
  return (
    <button
      {...rest}
      type={rest.type ?? "button"}
      className={className}
      onClick={(event) => {
        rest.onClick?.(event);
        if (!event.defaultPrevented) {
          setOpen(false);
        }
      }}
    >
      {children}
    </button>
  );
}

export function DialogContent({
  children,
  className,
  hideClose,
  ...rest
}: DialogContentProps) {
  const { open, setOpen, titleId, descriptionId } = useDialog();
  const contentRef = useRef<HTMLDivElement>(null);

  useFocusTrap(contentRef, open);
  useEscapeKey(() => setOpen(false), open);

  useEffect(() => {
    if (!open) return;
    const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;
    const prevOverflow = document.body.style.overflow;
    const prevPadding = document.body.style.paddingRight;
    document.body.style.overflow = "hidden";
    document.body.style.paddingRight = `${scrollbarWidth}px`;
    return () => {
      document.body.style.overflow = prevOverflow;
      document.body.style.paddingRight = prevPadding;
    };
  }, [open]);

  if (!open || typeof document === "undefined") {
    return null;
  }

  return createPortal(
    <>
      <div
        className="pf-dialog__overlay"
        data-open="true"
        aria-hidden
        onClick={() => setOpen(false)}
      />
      <div
        {...rest}
        ref={contentRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={descriptionId}
        data-open="true"
        className={joinClasses("pf-dialog__content", className)}
        onClick={(event) => event.stopPropagation()}
      >
        {children}
        {hideClose ? null : (
          <button
            type="button"
            className="pf-dialog__close"
            aria-label="Close"
            onClick={() => setOpen(false)}
          >
            <Icon name="x" size="md" aria-hidden />
          </button>
        )}
      </div>
    </>,
    document.body,
  );
}

export function DialogHeader({
  className,
  ...rest
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      {...rest}
      className={joinClasses("pf-dialog__header", className)}
    />
  );
}

export function DialogTitle({
  className,
  children,
  id: idProp,
  ...rest
}: HTMLAttributes<HTMLHeadingElement>) {
  const { titleId, setTitleId } = useDialog();
  const id = idProp ?? titleId;

  useEffect(() => {
    if (idProp != null) {
      setTitleId(idProp);
    }
  }, [idProp, setTitleId]);

  return (
    <h2
      {...rest}
      id={id}
      className={joinClasses("pf-dialog__title", className)}
    >
      {children}
    </h2>
  );
}

export function DialogDescription({
  className,
  children,
  id: idProp,
  variant = "default",
  hintLabel,
  ...rest
}: DialogDescriptionProps) {
  const { descriptionId, setDescriptionId } = useDialog();
  const id = idProp ?? descriptionId;

  useEffect(() => {
    if (idProp != null) {
      setDescriptionId(idProp);
    }
  }, [idProp, setDescriptionId]);

  if (variant === "hint") {
    return (
      <>
        <span
          {...rest}
          id={id}
          className={joinClasses("pf-sr-only", className)}
        >
          {children}
        </span>
        <InfoHover
          className="pf-dialog__info-hover"
          label={hintLabel ?? "About this dialog"}
          content={
            <div className="pf-info-hover__rich">{children}</div>
          }
        />
      </>
    );
  }

  return (
    <p
      {...rest}
      id={id}
      className={joinClasses("pf-dialog__description", className)}
    >
      {children}
    </p>
  );
}

export function DialogBody({
  className,
  ...rest
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div {...rest} className={joinClasses("pf-dialog__body", className)} />
  );
}

export function DialogFooter({
  className,
  ...rest
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div {...rest} className={joinClasses("pf-dialog__footer", className)} />
  );
}

/** @deprecated Overlay is rendered inside DialogContent */
export function DialogPortal({ children }: { children: ReactNode }) {
  return <>{children}</>;
}

/** @deprecated Overlay is rendered inside DialogContent */
export function DialogOverlay() {
  return null;
}
