"use client";

import { Pause, Play, RotateCcw, Settings2 } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Field, Input, Label } from "@/components/ui/form";
import { Progress } from "@/components/ui/progress";
import { storageKeys } from "@/lib/constants";
import { useLocalStorage } from "@/hooks/use-local-storage";
import type { PomodoroSettings } from "@/types/studentos";
import { useToast } from "@/components/ui/toast";

type TimerMode = "focus" | "break";

const defaultSettings: PomodoroSettings = { focusMinutes: 25, breakMinutes: 5 };

export function PomodoroTimer() {
  const [settings, setSettings] = useLocalStorage<PomodoroSettings>(storageKeys.pomodoro, defaultSettings);
  const [mode, setMode] = useState<TimerMode>("focus");
  const [isRunning, setIsRunning] = useState(false);
  const [sessions, setSessions] = useState(0);
  const totalSeconds = (mode === "focus" ? settings.focusMinutes : settings.breakMinutes) * 60;
  const [remainingSeconds, setRemainingSeconds] = useState(defaultSettings.focusMinutes * 60);
  const { toast } = useToast();

  useEffect(() => {
    if (!isRunning) return;
    const interval = window.setInterval(() => {
      setRemainingSeconds((seconds) => {
        if (seconds > 1) return seconds - 1;

        const message = mode === "focus" ? "Focus session complete. Take a break." : "Break complete. Ready for focus.";
        const nextMode: TimerMode = mode === "focus" ? "break" : "focus";
        const nextSeconds = (nextMode === "focus" ? settings.focusMinutes : settings.breakMinutes) * 60;

        if (mode === "focus") setSessions((current) => current + 1);
        setMode(nextMode);
        setIsRunning(false);
        toast({ title: "Pomodoro complete", description: message });
        if ("Notification" in window && Notification.permission === "granted") {
          new Notification("StudentOS", { body: message });
        }

        return nextSeconds;
      });
    }, 1000);
    return () => window.clearInterval(interval);
  }, [isRunning, mode, settings.breakMinutes, settings.focusMinutes, toast]);

  const timeLabel = useMemo(() => {
    const minutes = Math.floor(remainingSeconds / 60).toString().padStart(2, "0");
    const seconds = (remainingSeconds % 60).toString().padStart(2, "0");
    return `${minutes}:${seconds}`;
  }, [remainingSeconds]);

  function startTimer() {
    if ("Notification" in window && Notification.permission === "default") {
      Notification.requestPermission();
    }
    setIsRunning(true);
  }

  return (
    <div className="grid gap-4 lg:grid-cols-[1fr_340px]">
      <Card>
        <CardHeader>
          <CardTitle>Pomodoro timer</CardTitle>
          <CardDescription>Run focused study sessions with short recovery breaks.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-8">
          <div className="mx-auto flex aspect-square w-full max-w-72 flex-col items-center justify-center rounded-full border-8 border-cyan-100 bg-white shadow-sm dark:border-cyan-950 dark:bg-slate-950">
            <p className="text-sm font-medium uppercase tracking-wide text-cyan-700 dark:text-cyan-300">{mode}</p>
            <p className="mt-3 text-6xl font-semibold tracking-tight">{timeLabel}</p>
            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">{sessions} sessions completed</p>
          </div>
          <Progress value={100 - (remainingSeconds / totalSeconds) * 100} />
          <div className="flex flex-wrap justify-center gap-2">
            <Button type="button" onClick={isRunning ? () => setIsRunning(false) : startTimer}>
              {isRunning ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
              {isRunning ? "Pause" : "Start"}
            </Button>
            <Button type="button" variant="secondary" onClick={() => setRemainingSeconds(totalSeconds)}>
              <RotateCcw className="h-4 w-4" /> Reset
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><Settings2 className="h-4 w-4" /> Timer settings</CardTitle>
          <CardDescription>Customize focus and break durations.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Field>
            <Label htmlFor="focus-minutes">Focus minutes</Label>
            <Input
              id="focus-minutes"
              type="number"
              min={1}
              value={settings.focusMinutes}
              onChange={(event) => {
                const focusMinutes = Number(event.target.value);
                setSettings({ ...settings, focusMinutes });
                if (mode === "focus" && !isRunning) setRemainingSeconds(focusMinutes * 60);
              }}
            />
            <p className="text-xs text-slate-500 dark:text-slate-400">Duration of focus study session (e.g. 25)</p>
          </Field>
          <Field>
            <Label htmlFor="break-minutes">Break minutes</Label>
            <Input
              id="break-minutes"
              type="number"
              min={1}
              value={settings.breakMinutes}
              onChange={(event) => {
                const breakMinutes = Number(event.target.value);
                setSettings({ ...settings, breakMinutes });
                if (mode === "break" && !isRunning) setRemainingSeconds(breakMinutes * 60);
              }}
            />
            <p className="text-xs text-slate-500 dark:text-slate-400">Duration of short recovery break (e.g. 5)</p>
          </Field>
        </CardContent>
      </Card>
    </div>
  );
}
