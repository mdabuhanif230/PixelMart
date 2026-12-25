"use client";

import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";

type Mode = "light" | "dark";
const STORAGE_KEY = "pixelmart:theme";
const LEGACY_KEY = "pixelmart:public-theme";

/** Apply the single user preference to both the public storefront and dashboard shells. */
export function applyTheme(mode: Mode) {
  const publicScope = document.querySelector<HTMLElement>("[data-public-theme]");
  if (publicScope) {
    publicScope.dataset.theme = mode === "dark" ? "pixelmart-marketing-dark" : "pixelmart-marketing";
  }
  // Dashboards use the dedicated obsidian / light dashboard themes.
  document.documentElement.dataset.theme = mode === "dark" ? "pixelmart" : "pixelmart-light";
}

function readStoredMode(): Mode {
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (stored === "light" || stored === "dark") return stored;
    const legacy = window.localStorage.getItem(LEGACY_KEY);
    if (legacy === "pixelmart-marketing-dark" || legacy === "dark") return "dark";
  } catch {
    /* storage unavailable */
  }
  return "light";
}

export function ThemeToggle() {
  const [mode, setMode] = useState<Mode>("light");

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- restore the saved theme after hydration
    setMode(readStoredMode());
    applyTheme(readStoredMode());
  }, []);

  const toggleTheme = () => {
    const nextMode: Mode = mode === "light" ? "dark" : "light";
    applyTheme(nextMode);
    try {
      window.localStorage.setItem(STORAGE_KEY, nextMode);
      // Keep the legacy key in sync for existing bookmarks / tests.
      window.localStorage.setItem(
        LEGACY_KEY,
        nextMode === "dark" ? "pixelmart-marketing-dark" : "pixelmart-marketing"
      );
    } catch (error) {
      console.error("Could not save PixelMart theme preference.", error);
    }
    setMode(nextMode);
  };

  return (
    <button
      type="button"
      onClick={toggleTheme}
      className="btn btn-ghost btn-sm btn-circle border border-line text-mute hover:text-ink"
      aria-label={`Switch to ${mode === "light" ? "dark" : "light"} mode`}
      title={`Switch to ${mode === "light" ? "dark" : "light"} mode`}
    >
      {mode === "light" ? <Moon size={16} /> : <Sun size={16} />}
    </button>
  );
}
