// hooks\useKeyboardShortcuts.ts

"use client";

import { useEffect, useCallback } from "react";

export interface KeyboardShortcutHandlers {
  onF1?: () => void;
  onF2?: () => void;
  onF3?: () => void;
  onF4?: () => void;
  onCtrlS?: () => void;
  onEscape?: () => void;
  onEnter?: () => void;
}

/**
 * Custom hook to handle keyboard shortcuts
 * F1: Customer lookup
 * F2: Payment method
 * F3: Add item
 * F4: Delete item
 * Ctrl+S: Save document
 * Escape: Close/Cancel
 */
export function useKeyboardShortcuts(handlers: KeyboardShortcutHandlers) {
  const handleKeyDown = useCallback(
    (event: KeyboardEvent) => {
      // Prevent shortcuts when typing in input fields
      const target = event.target as HTMLElement;
      const isInputField =
        target.tagName === "INPUT" ||
        target.tagName === "TEXTAREA" ||
        target.isContentEditable;

      // F1: Customer lookup
      if (event.key === "F1") {
        event.preventDefault();
        handlers.onF1?.();
        return;
      }

      // F2: Payment method
      if (event.key === "F2") {
        event.preventDefault();
        handlers.onF2?.();
        return;
      }

      // F3: Add item
      if (event.key === "F3") {
        event.preventDefault();
        handlers.onF3?.();
        return;
      }

      // F4: Delete item
      if (event.key === "F4") {
        event.preventDefault();
        handlers.onF4?.();
        return;
      }

      // Escape: Close/Cancel
      if (event.key === "Escape") {
        handlers.onEscape?.();
        return;
      }

      // Only handle Ctrl+S and Enter if not in input field
      if (!isInputField) {
        // Ctrl+S: Save
        if (event.ctrlKey && event.key === "s") {
          event.preventDefault();
          handlers.onCtrlS?.();
          return;
        }

        // Enter: Confirm
        if (event.key === "Enter") {
          handlers.onEnter?.();
          return;
        }
      }
    },
    [handlers]
  );

  useEffect(() => {
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleKeyDown]);
}
