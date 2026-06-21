"use client";

import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Field, Input, Label } from "@/components/ui/form";
import { storageKeys } from "@/lib/constants";
import { useThemePreferences } from "@/hooks/use-theme";
import { useToast } from "@/components/ui/toast";
import type { UserPreferences } from "@/types/studentos";

type ThemeMode = {
  value: string;
  label: string;
  description: string;
  theme: UserPreferences["theme"];
  colorTheme: UserPreferences["colorTheme"];
  swatches: [string, string, string];
};

const themeModes: ThemeMode[] = [
  {
    value: "system",
    label: "System",
    description: "Follow this device.",
    theme: "system",
    colorTheme: "classic",
    swatches: ["#0891b2", "#f8fafc", "#020617"],
  },
  {
    value: "light",
    label: "Light",
    description: "Classic bright mode.",
    theme: "light",
    colorTheme: "classic",
    swatches: ["#0891b2", "#ffffff", "#e0f7fb"],
  },
  {
    value: "dark",
    label: "Dark",
    description: "Classic dark mode.",
    theme: "dark",
    colorTheme: "classic",
    swatches: ["#0891b2", "#020617", "#0f172a"],
  },
  {
    value: "rose",
    label: "Rose",
    description: "Pink, soft, and expressive.",
    theme: "light",
    colorTheme: "rose",
    swatches: ["#e11d48", "#fff1f5", "#ffe4ec"],
  },
  {
    value: "ocean",
    label: "Ocean",
    description: "Blue and calm.",
    theme: "light",
    colorTheme: "ocean",
    swatches: ["#2563eb", "#eff6ff", "#dbeafe"],
  },
  {
    value: "play",
    label: "Play",
    description: "Bright and kid-friendly.",
    theme: "light",
    colorTheme: "play",
    swatches: ["#7c3aed", "#f5f3ff", "#f59e0b"],
  },
  {
    value: "forest",
    label: "Forest",
    description: "Fresh and balanced.",
    theme: "light",
    colorTheme: "forest",
    swatches: ["#059669", "#ecfdf5", "#d1fae5"],
  },
  {
    value: "sunset",
    label: "Sunset",
    description: "Warm and energetic.",
    theme: "light",
    colorTheme: "sunset",
    swatches: ["#ea580c", "#fff7ed", "#ffedd5"],
  },
  {
    value: "lavender",
    label: "Lavender",
    description: "Soft and dreamy.",
    theme: "light",
    colorTheme: "lavender",
    swatches: ["#8b7ad8", "#f6f2ff", "#eee7ff"],
  },
  {
    value: "mono",
    label: "Mono",
    description: "Quiet adult workspace.",
    theme: "light",
    colorTheme: "mono",
    swatches: ["#334155", "#f1f5f9", "#e2e8f0"],
  },
];

function getActiveThemeMode(preferences: UserPreferences) {
  const exactMode = themeModes.find(
    (mode) => mode.theme === preferences.theme && mode.colorTheme === preferences.colorTheme,
  );

  return exactMode?.value ?? preferences.colorTheme;
}

export function SettingsClient() {
  const { preferences, setPreferences } = useThemePreferences();
  const { toast } = useToast();
  const activeThemeMode = getActiveThemeMode(preferences);

  function clearStoredData() {
    Object.values(storageKeys).forEach((key) => window.localStorage.removeItem(key));
    toast({ title: "Stored data cleared", description: "Refresh the page to reload default values." });
  }

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle>Preferences</CardTitle>
          <CardDescription>Theme and profile settings are stored on this device.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Field>
            <Label htmlFor="student-name">Display name</Label>
            <Input id="student-name" value={preferences.studentName} onChange={(event) => setPreferences({ ...preferences, studentName: event.target.value })} />
            <p className="text-xs text-slate-500 dark:text-slate-400">Your name to personalize the dashboard (e.g. Alex)</p>
          </Field>
          <Field>
            <Label>Theme mode</Label>
            <div className="grid gap-2 sm:grid-cols-2">
              {themeModes.map((mode) => {
                const selected = activeThemeMode === mode.value;

                return (
                  <button
                    key={mode.value}
                    type="button"
                    onClick={() =>
                      setPreferences({
                        ...preferences,
                        theme: mode.theme,
                        colorTheme: mode.colorTheme,
                      })
                    }
                    className={[
                      "flex min-h-20 items-center justify-between gap-3 rounded-md border p-3 text-left transition",
                      selected
                        ? "border-[var(--accent)] bg-[var(--accent-muted)] text-[var(--accent-muted-foreground)]"
                        : "border-[var(--border)] bg-[var(--surface)] hover:bg-[var(--surface-soft)]",
                    ].join(" ")}
                    aria-pressed={selected}
                  >
                    <span className="min-w-0">
                      <span className="block text-sm font-semibold">{mode.label}</span>
                      <span className="mt-1 block text-xs text-slate-500 dark:text-slate-400">{mode.description}</span>
                    </span>
                    <span className="flex shrink-0 -space-x-1" aria-hidden="true">
                      {mode.swatches.map((color) => (
                        <span
                          key={color}
                          className="h-5 w-5 rounded-full border border-white shadow-sm dark:border-slate-950"
                          style={{ backgroundColor: color }}
                        />
                      ))}
                    </span>
                  </button>
                );
              })}
            </div>
          </Field>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Data management</CardTitle>
          <CardDescription>Remove all StudentOS localStorage records from this browser.</CardDescription>
        </CardHeader>
        <CardContent>
          <Button type="button" variant="danger" onClick={clearStoredData}>
            <Trash2 className="h-4 w-4" /> Clear stored data
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
