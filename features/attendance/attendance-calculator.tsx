"use client";

import { useMemo, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Field, Input, Label, Select } from "@/components/ui/form";
import { Progress } from "@/components/ui/progress";
import { targetAttendanceOptions } from "@/lib/constants";
import { calculateAttendance } from "@/utils/calculators";
import type { AttendanceInput } from "@/types/studentos";
import { clamp, formatPercent } from "@/lib/utils";

export function AttendanceCalculator() {
  const [input, setInput] = useState<AttendanceInput>({ totalClasses: 40, attendedClasses: 34, targetPercentage: 75 });
  const result = useMemo(() => calculateAttendance(input), [input]);

  function toWholeNumber(value: string, min = 0) {
    return Math.max(min, Math.floor(Number(value) || min));
  }

  return (
    <div className="grid gap-4 lg:grid-cols-[1fr_360px]">
      <Card>
        <CardHeader>
          <CardTitle>Attendance calculator</CardTitle>
          <CardDescription>See your current standing and how many classes you can miss or need to attend.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-3">
          <Field>
            <Label htmlFor="total-classes">Total classes</Label>
            <Input id="total-classes" type="number" min={0} value={input.totalClasses} onChange={(event) => setInput({ ...input, totalClasses: toWholeNumber(event.target.value) })} />
            <p className="text-xs text-slate-500 dark:text-slate-400">Total scheduled sessions for this course (e.g. 40)</p>
          </Field>
          <Field>
            <Label htmlFor="attended-classes">Classes attended</Label>
            <Input
              id="attended-classes"
              type="number"
              min={0}
              value={input.attendedClasses}
              onChange={(event) => {
                const attendedClasses = clamp(toWholeNumber(event.target.value), 0, input.totalClasses);
                setInput({ ...input, attendedClasses });
              }}
            />
            <p className="text-xs text-slate-500 dark:text-slate-400">Number of sessions you actually attended (e.g. 34)</p>
          </Field>
          <Field>
            <Label htmlFor="target-attendance">Target</Label>
            <Select id="target-attendance" value={input.targetPercentage} onChange={(event) => setInput({ ...input, targetPercentage: Number(event.target.value) as AttendanceInput["targetPercentage"] })}>
              {targetAttendanceOptions.map((target) => <option key={target} value={target}>{target}%</option>)}
            </Select>
            <p className="text-xs text-slate-500 dark:text-slate-400">Minimum attendance percentage required (e.g. 75%)</p>
          </Field>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Current attendance</CardTitle>
          <CardDescription>Target: {input.targetPercentage}% minimum</CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          <div>
            <p className="text-4xl font-semibold">{formatPercent(result.percentage)}</p>
            <Progress className="mt-3" value={result.percentage} />
          </div>
          <div className="grid gap-3 text-sm">
            <div className="rounded-md bg-slate-50 p-3 dark:bg-slate-900">Classes you can miss: <strong>{result.classesCanMiss}</strong></div>
            <div className="rounded-md bg-slate-50 p-3 dark:bg-slate-900">Classes needed for target: <strong>{result.classesNeeded}</strong></div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
