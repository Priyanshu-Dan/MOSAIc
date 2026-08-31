"use client";

import { useEffect, useState } from "react";

type Theme = "light" | "dark";

export function useTheme() {
  const [theme, setTheme] = useState<Theme>("light");

  useEffect(() => {
    // Initial load
    const stored = localStorage.getItem("mosaic-theme") as Theme | null;
    const systemDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    const resolved: Theme = stored ?? (systemDark ? "dark" : "light");
    setTheme(resolved);
    
    // Sync across components
    const handleSync = () => {
      const updated = localStorage.getItem("mosaic-theme") as Theme | null;
      if (updated) setTheme(updated);
    };
    window.addEventListener("mosaic-theme-change", handleSync);
    return () => window.removeEventListener("mosaic-theme-change", handleSync);
  }, []);

  const toggle = () => {
    const next: Theme = theme === "dark" ? "light" : "dark";
    setTheme(next);
    try {
      localStorage.setItem("mosaic-theme", next);
      document.documentElement.classList.toggle("dark", next === "dark");
      window.dispatchEvent(new Event("mosaic-theme-change"));
    } catch (_) {
      // Storage unavailable
    }
  };

  return { theme, toggle };
}
