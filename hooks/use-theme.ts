"use client";

import { useEffect } from "react";
import { storageKeys } from "@/lib/constants";
import { useLocalStorage } from "@/hooks/use-local-storage";
import type { UserPreferences } from "@/types/studentos";

const defaultPreferences: UserPreferences = {
  theme: "system",
  studentName: "Student",
};

export function useThemePreferences() {
  const [preferences, setPreferences, loaded] = useLocalStorage<UserPreferences>(
    storageKeys.preferences,
    defaultPreferences,
  );

  useEffect(() => {
    if (!loaded) return;
    const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    const shouldUseDark = preferences.theme === "dark" || (preferences.theme === "system" && prefersDark);
    document.documentElement.classList.toggle("dark", shouldUseDark);
  }, [loaded, preferences.theme]);

  return { preferences, setPreferences, loaded };
}
