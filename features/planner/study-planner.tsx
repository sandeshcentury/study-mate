"use client";

import { CalendarPlus, CheckCircle2, Trash2 } from "lucide-react";
import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Field, Input, Label } from "@/components/ui/form";
import { Progress } from "@/components/ui/progress";
import { storageKeys } from "@/lib/constants";
import { formatDate } from "@/lib/utils";
import { useLocalStorage } from "@/hooks/use-local-storage";
import type { StudyPlan, StudyPlanInput } from "@/types/studentos";
import { generateStudyPlan, getCompletionPercentage } from "@/utils/calculators";
import { useToast } from "@/components/ui/toast";

function defaultExamDate() {
  const date = new Date();
  date.setDate(date.getDate() + 21);
  return date.toISOString().slice(0, 10);
}

export function StudyPlanner() {
  const [plans, setPlans] = useLocalStorage<StudyPlan[]>(storageKeys.studyPlans, []);
  const [input, setInput] = useState<StudyPlanInput>({
    subject: "Mathematics",
    examDate: defaultExamDate(),
    chapters: 12,
    dailyHours: 2,
  });
  const { toast } = useToast();
  const activePlan = plans[0];
  const completion = useMemo(() => (activePlan ? getCompletionPercentage(activePlan) : 0), [activePlan]);

  function toPositiveNumber(value: string, fallback: number) {
    return Math.max(fallback, Number(value) || fallback);
  }

  function createPlan() {
    if (!input.subject.trim() || !input.examDate) return;
    const plan = generateStudyPlan(input);
    setPlans((current) => [plan, ...current]);
    toast({ title: "Study plan created", description: `${plan.days.length} calendar blocks generated for ${plan.subject}.` });
  }

  function toggleDay(planId: string, dayId: string) {
    setPlans((current) =>
      current.map((plan) =>
        plan.id === planId
          ? { ...plan, days: plan.days.map((day) => (day.id === dayId ? { ...day, completed: !day.completed } : day)) }
          : plan,
      ),
    );
  }

  return (
    <div className="grid gap-4 xl:grid-cols-[380px_1fr]">
      <Card>
        <CardHeader>
          <CardTitle>Smart study planner</CardTitle>
          <CardDescription>Generate a chapter plan with built-in revision days.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Field>
            <Label htmlFor="plan-subject">Subject</Label>
            <Input id="plan-subject" value={input.subject} onChange={(event) => setInput({ ...input, subject: event.target.value })} />
            <p className="text-xs text-slate-500 dark:text-slate-400">Course or topic name (e.g. Chemistry, History)</p>
          </Field>
          <Field>
            <Label htmlFor="exam-date">Exam date</Label>
            <Input id="exam-date" type="date" value={input.examDate} onChange={(event) => setInput({ ...input, examDate: event.target.value })} />
            <p className="text-xs text-slate-500 dark:text-slate-400">The date of your upcoming exam (e.g. 07/15/2026)</p>
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field>
              <Label htmlFor="chapters">Chapters</Label>
              <Input id="chapters" type="number" min={1} value={input.chapters} onChange={(event) => setInput({ ...input, chapters: Math.floor(toPositiveNumber(event.target.value, 1)) })} />
              <p className="text-xs text-slate-500 dark:text-slate-400">Number of chapters or modules to cover (e.g. 12)</p>
            </Field>
            <Field>
              <Label htmlFor="daily-hours">Daily hours</Label>
              <Input id="daily-hours" type="number" min={0.5} step={0.5} value={input.dailyHours} onChange={(event) => setInput({ ...input, dailyHours: toPositiveNumber(event.target.value, 0.5) })} />
              <p className="text-xs text-slate-500 dark:text-slate-400">Hours you plan to study each day (e.g. 2, 2.5)</p>
            </Field>
          </div>
          <Button type="button" className="w-full" onClick={createPlan}>
            <CalendarPlus className="h-4 w-4" /> Generate schedule
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <CardTitle>{activePlan ? activePlan.subject : "Calendar view"}</CardTitle>
              <CardDescription>{activePlan ? `Exam on ${formatDate(activePlan.examDate)} · ${Math.round(completion)}% complete` : "Create a plan to start tracking progress."}</CardDescription>
            </div>
            {activePlan ? (
              <Button type="button" variant="ghost" onClick={() => setPlans((current) => current.filter((plan) => plan.id !== activePlan.id))}>
                <Trash2 className="h-4 w-4" /> Delete
              </Button>
            ) : null}
          </div>
        </CardHeader>
        <CardContent>
          {activePlan ? (
            <div className="space-y-5">
              <Progress value={completion} />
              <div className="grid gap-3 md:grid-cols-2 2xl:grid-cols-3">
                {activePlan.days.map((day) => (
                  <motion.button
                    key={day.id}
                    layout
                    type="button"
                    onClick={() => day.type !== "exam" && toggleDay(activePlan.id, day.id)}
                    className="min-h-28 rounded-md border border-slate-200 p-4 text-left transition hover:bg-slate-50 disabled:cursor-default dark:border-slate-800 dark:hover:bg-slate-900"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">{formatDate(day.date)} · {day.type}</p>
                        <p className="mt-2 text-sm font-semibold">{day.title}</p>
                        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{day.hours ? `${day.hours} study hours` : "No study hours"}</p>
                      </div>
                      {day.completed ? <CheckCircle2 className="h-5 w-5 text-emerald-500" aria-hidden="true" /> : null}
                    </div>
                  </motion.button>
                ))}
              </div>
            </div>
          ) : (
            <div className="rounded-md border border-dashed border-slate-300 p-10 text-center text-sm text-slate-500 dark:border-slate-700 dark:text-slate-400">
              No plans saved yet.
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
