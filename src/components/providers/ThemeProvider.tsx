"use client";

import { useEffect, useMemo } from "react";
import { useAdmin } from "@/store/admin";
import { resolveThemeForDate } from "@/lib/themes/seasonal";

/** Light mode only — dark mode toggle removed. */
export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const themeSettings = useAdmin((s) => s.settings.theme);

  const activeTheme = useMemo(() => {
    return resolveThemeForDate(
      new Date(),
      themeSettings.schedule,
      themeSettings.mode,
      themeSettings.themeId
    );
  }, [themeSettings]);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.remove("dark");
    root.classList.remove("high-contrast");
    root.style.colorScheme = "light";
    root.setAttribute("data-theme", activeTheme);
  }, [activeTheme]);

  return <>{children}</>;
}
