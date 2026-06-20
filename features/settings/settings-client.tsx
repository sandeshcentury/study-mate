"use client";

import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Field, Input, Label, Select } from "@/components/ui/form";
import { storageKeys } from "@/lib/constants";
import { useThemePreferences } from "@/hooks/use-theme";
import { useToast } from "@/components/ui/toast";
import type { UserPreferences } from "@/types/studentos";

export function SettingsClient() {
  const { preferences, setPreferences } = useThemePreferences();
  const { toast } = useToast();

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
            <Label htmlFor="theme">Theme</Label>
            <Select id="theme" value={preferences.theme} onChange={(event) => setPreferences({ ...preferences, theme: event.target.value as UserPreferences["theme"] })}>
              <option value="system">System</option>
              <option value="light">Light</option>
              <option value="dark">Dark</option>
            </Select>
            <p className="text-xs text-slate-500 dark:text-slate-400">Select your preferred application color theme</p>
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
