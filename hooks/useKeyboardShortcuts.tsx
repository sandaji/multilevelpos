import { useEffect } from "react";

type ShortcutHandler = (event: KeyboardEvent) => void;

interface ShortcutMap {
  [key: string]: {
    handler: ShortcutHandler;
    description: string;
  };
}

export function useKeyboardShortcuts(shortcuts: ShortcutMap) {
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      // Function keys (F1-F12)
      if (event.key.match(/^F\d+$/)) {
        const shortcut = shortcuts[event.key];
        if (shortcut) {
          event.preventDefault();
          shortcut.handler(event);
        }
        return;
      }

      // Ctrl/Cmd combinations
      if (
        (event.ctrlKey || event.metaKey) &&
        shortcuts[`Ctrl+${event.key.toUpperCase()}`]
      ) {
        event.preventDefault();
        shortcuts[`Ctrl+${event.key.toUpperCase()}`].handler(event);
        return;
      }

      // Handle Escape key
      if (event.key === "Escape" && shortcuts["Escape"]) {
        event.preventDefault();
        shortcuts["Escape"].handler(event);
        return;
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [shortcuts]);
}

// Example usage:
// useKeyboardShortcuts({
//   'F1': {
//     handler: () => customerLookup(),
//     description: 'Customer Lookup'
//   },
//   'Ctrl+S': {
//     handler: () => saveDocument(),
//     description: 'Save Document'
//   }
// });
