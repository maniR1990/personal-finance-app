"use client";

import { Toaster } from "sonner";

/** Default length for save / autosave feedback (avoid double-submit window). */
export const PF_TOAST_DURATION_MS = 2000;

/**
 * Global toast host styled with platform tokens. Mount once near the app root
 * (e.g. Next.js `layout.tsx` `<body>`). Use `toast` from this package for messages.
 *
 * @see https://sonner.emilkowal.ski/
 */
export function PfToaster() {
  return (
    <Toaster
      className="pf-toaster"
      position="bottom-right"
      duration={PF_TOAST_DURATION_MS}
      richColors
      closeButton={false}
      expand={false}
      visibleToasts={4}
      offset="1rem"
      gap={10}
      toastOptions={{
        duration: PF_TOAST_DURATION_MS,
        classNames: {
          toast: "pf-toast",
          title: "pf-toast__title",
          description: "pf-toast__description",
        },
      }}
    />
  );
}
