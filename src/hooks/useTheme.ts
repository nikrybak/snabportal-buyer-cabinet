import { useCallback, useEffect, useState } from "react";
import { flushSync } from "react-dom";
import type { ThemeMode } from "@/domain";

const THEME_STORAGE_KEY = "buyer-portal-theme";

function readInitialTheme(): ThemeMode {
  if (typeof window === "undefined") {
    return "dark";
  }
  try {
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === "light" || saved === "dark") {
      return saved;
    }
  } catch {
    // ignore storage access issues
  }
  return "dark";
}

function applyThemeToDocument(theme: ThemeMode): void {
  document.documentElement.setAttribute("data-theme", theme);
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // ignore storage access issues
  }
}

export function useTheme(): readonly [ThemeMode, () => void] {
  const [theme, setTheme] = useState<ThemeMode>(readInitialTheme);

  useEffect(() => {
    applyThemeToDocument(theme);
  }, [theme]);

  const toggleTheme = useCallback(() => {
    const next: ThemeMode = theme === "dark" ? "light" : "dark";
    const prefersReducedMotion =
      typeof window !== "undefined" &&
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (typeof document.startViewTransition !== "function" || prefersReducedMotion) {
      document.documentElement.classList.add("theme-transitioning");
      setTheme(next);
      applyThemeToDocument(next);
      window.setTimeout(() => {
        document.documentElement.classList.remove("theme-transitioning");
      }, 320);
      return;
    }

    const directionAttr = next === "light" ? "to-light" : "to-dark";
    document.documentElement.setAttribute("data-theme-transition", directionAttr);

    const transition = document.startViewTransition(() => {
      flushSync(() => {
        setTheme(next);
      });
      applyThemeToDocument(next);
    });

    void transition.finished.finally(() => {
      document.documentElement.removeAttribute("data-theme-transition");
    });
  }, [theme]);

  return [theme, toggleTheme] as const;
}
