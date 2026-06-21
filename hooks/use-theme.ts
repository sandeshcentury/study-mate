"use client";

import { useEffect } from "react";
import { storageKeys } from "@/lib/constants";
import { useLocalStorage } from "@/hooks/use-local-storage";
import type { UserPreferences } from "@/types/studentos";

const defaultPreferences: UserPreferences = {
  theme: "system",
  colorTheme: "classic",
  studentName: "Student",
};

export function useThemePreferences() {
  const [preferences, setPreferences, loaded] = useLocalStorage<UserPreferences>(
    storageKeys.preferences,
    defaultPreferences,
  );
  const normalizedPreferences = { ...defaultPreferences, ...preferences };

  useEffect(() => {
    if (!loaded) return;
    const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    const shouldUseDark =
      normalizedPreferences.theme === "dark" ||
      (normalizedPreferences.theme === "system" && prefersDark);
    document.documentElement.classList.toggle("dark", shouldUseDark);
    document.documentElement.dataset.palette = normalizedPreferences.colorTheme;
  }, [loaded, normalizedPreferences.colorTheme, normalizedPreferences.theme]);

  return { preferences: normalizedPreferences, setPreferences, loaded };
}
