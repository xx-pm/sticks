import { emit, listen } from "@tauri-apps/api/event";
import { useCallback, useEffect, useState } from "react";

export type Theme = "light" | "dark";

const STORAGE_KEY = "sticks-theme";

function readTheme(): Theme {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored === "light" || stored === "dark") return stored;
  } catch {
    // Storage can be unavailable; fall back to the system setting.
  }
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

function applyTheme(theme: Theme): void {
  document.documentElement.dataset.theme = theme;
}

// Call before the first render so the window never flashes the wrong theme.
export function initTheme(): void {
  applyTheme(readTheme());
}

// The theme is shared by all note windows: the choice is stored once and broadcast to the others.
export function useTheme(): [Theme, () => void] {
  const [theme, setTheme] = useState<Theme>(readTheme);

  useEffect(() => {
    const unlisten = listen<Theme>("theme-changed", ({ payload }) => {
      applyTheme(payload);
      setTheme(payload);
    });
    return () => void unlisten.then((fn) => fn());
  }, []);

  const toggle = useCallback((): void => {
    const next: Theme = theme === "dark" ? "light" : "dark";
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // The choice still applies to the open windows.
    }
    applyTheme(next);
    setTheme(next);
    void emit("theme-changed", next);
  }, [theme]);

  return [theme, toggle];
}
