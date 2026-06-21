"use client";

import { Calculator } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Field, Input, Label } from "@/components/ui/form";
import { useState } from "react";
import { calculateGoalGrade } from "@/utils/calculators";
import { clamp } from "@/lib/utils";

export function GoalGradeCalculator() {
  const [currentGrade, setCurrentGrade] = useState(86);
  const [finalWeight, setFinalWeight] = useState(30);
  const [desiredGrade, setDesiredGrade] = useState(90);
  const required = calculateGoalGrade({ currentGrade, finalWeight, desiredGrade });

  function toNumber(value: string, fallback = 0) {
    return Number(value) || fallback;
  }

  return (
    <Card className="max-w-3xl">
      <CardHeader>
        <CardTitle>Goal grade calculator</CardTitle>
        <CardDescription>Estimate the final exam score needed to hit your target course grade.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-5">
        <div className="grid gap-4 sm:grid-cols-3">
          <Field>
            <Label htmlFor="current-grade">Current grade %</Label>
            <Input id="current-grade" type="number" value={currentGrade} onChange={(event) => setCurrentGrade(toNumber(event.target.value))} />
            <p className="text-xs text-slate-500 dark:text-slate-400">Your average score in the class so far (e.g. 85)</p>
          </Field>
          <Field>
            <Label htmlFor="final-weight">Final exam weight %</Label>
            <Input id="final-weight" type="number" min={1} max={100} value={finalWeight} onChange={(event) => setFinalWeight(clamp(toNumber(event.target.value, 1), 1, 100))} />
            <p className="text-xs text-slate-500 dark:text-slate-400">Percentage of course grade final exam represents (e.g. 30)</p>
          </Field>
          <Field>
            <Label htmlFor="desired-grade">Desired final grade %</Label>
            <Input id="desired-grade" type="number" value={desiredGrade} onChange={(event) => setDesiredGrade(toNumber(event.target.value))} />
            <p className="text-xs text-slate-500 dark:text-slate-400">The overall target grade you want to achieve (e.g. 90)</p>
          </Field>
        </div>
        <div className="rounded-lg border border-cyan-200 bg-cyan-50 p-5 text-cyan-950 dark:border-cyan-900 dark:bg-cyan-950/40 dark:text-cyan-50">
          <div className="flex items-center gap-2 text-sm font-medium">
            <Calculator className="h-4 w-4" aria-hidden="true" />
            Required final exam score
          </div>
          <p className="mt-3 text-2xl font-semibold">
            You need {Number.isFinite(required) ? `${required.toFixed(1)}%` : "a valid final weight"} on your final exam to achieve {desiredGrade}%.
          </p>
          {required > 100 ? <p className="mt-2 text-sm">This target is above 100%, so the desired grade is not reachable with the current inputs.</p> : null}
        </div>
        <Button type="button">Calculate</Button>
      </CardContent>
    </Card>
  );
}
