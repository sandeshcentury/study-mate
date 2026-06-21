"use client";

import { Plus, RotateCcw, Save, Trash2 } from "lucide-react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Field, Input, Label, Select } from "@/components/ui/form";
import { gradePoints, storageKeys, nepalCurriculum } from "@/lib/constants";
import { createId } from "@/lib/utils";
import { useLocalStorage } from "@/hooks/use-local-storage";
import type { Grade, GpaSubject } from "@/types/studentos";
import { calculateGpa } from "@/utils/calculators";
import { useToast } from "@/components/ui/toast";

const defaultSubject = (): GpaSubject => ({
  id: createId("subject"),
  name: "",
  credits: 3,
  grade: "A",
});

function getGpaDescriptor(val: number) {
  if (val >= 3.6) return { grade: "A+", desc: "Outstanding" };
  if (val >= 3.2) return { grade: "A", desc: "Excellent" };
  if (val >= 2.8) return { grade: "B+", desc: "Very Good" };
  if (val >= 2.4) return { grade: "B", desc: "Good" };
  if (val >= 2.0) return { grade: "C+", desc: "Satisfactory" };
  if (val >= 1.6) return { grade: "C", desc: "Acceptable" };
  if (val >= 1.2) return { grade: "D", desc: "Basic" };
  return { grade: "NG", desc: "Not Graded" };
}

export function GpaCalculator() {
  const [selectedClass, setSelectedClass] = useLocalStorage<number>(storageKeys.selectedClass, 12);

  const getDefaultSubjects = (classNum: number): GpaSubject[] => {
    const list = nepalCurriculum[classNum] || [];
    return list.map((item) => ({
      id: createId("subject"),
      name: item.name,
      credits: item.credits,
      grade: "A",
    }));
  };

  const [subjects, setSubjects, isLoaded] = useLocalStorage<GpaSubject[]>(
    storageKeys.gpaSubjects,
    getDefaultSubjects(12)
  );
  const { toast } = useToast();
  const gpa = calculateGpa(subjects);

  function updateSubject(id: string, patch: Partial<GpaSubject>) {
    setSubjects((current) => current.map((subject) => (subject.id === id ? { ...subject, ...patch } : subject)));
  }

  function handleClassChange(classNum: number) {
    setSelectedClass(classNum);
    const defaults = getDefaultSubjects(classNum);
    setSubjects(defaults);
    toast({
      title: `Class ${classNum} loaded`,
      description: `Loaded defaults for Nepal Class ${classNum} curriculum.`,
    });
  }

  if (!isLoaded) {
    return (
      <div className="grid gap-4 lg:grid-cols-[1fr_320px] animate-pulse">
        <Card>
          <CardHeader>
            <div className="h-6 w-32 rounded bg-slate-200 dark:bg-slate-800" />
            <div className="mt-2 h-4 w-64 rounded bg-slate-200 dark:bg-slate-800" />
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="h-20 w-full max-w-sm rounded bg-slate-100 dark:bg-slate-900" />
            {[1, 2].map((i) => (
              <div key={i} className="grid gap-3 rounded-md border border-slate-200 p-4 dark:border-slate-800 md:grid-cols-[1fr_140px_140px_auto]">
                <div className="space-y-2">
                  <div className="h-4 w-20 rounded bg-slate-200 dark:bg-slate-800" />
                  <div className="h-10 rounded bg-slate-200 dark:bg-slate-800" />
                  <div className="h-3 w-40 rounded bg-slate-200 dark:bg-slate-800" />
                </div>
                <div className="space-y-2">
                  <div className="h-4 w-12 rounded bg-slate-200 dark:bg-slate-800" />
                  <div className="h-10 rounded bg-slate-200 dark:bg-slate-800" />
                  <div className="h-3 w-32 rounded bg-slate-200 dark:bg-slate-800" />
                </div>
                <div className="space-y-2">
                  <div className="h-4 w-12 rounded bg-slate-200 dark:bg-slate-800" />
                  <div className="h-10 rounded bg-slate-200 dark:bg-slate-800" />
                  <div className="h-3 w-32 rounded bg-slate-200 dark:bg-slate-800" />
                </div>
                <div className="h-10 w-10 self-end rounded bg-slate-200 dark:bg-slate-800" />
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="h-6 w-32 rounded bg-slate-200 dark:bg-slate-800" />
            <div className="mt-2 h-4 w-48 rounded bg-slate-200 dark:bg-slate-800" />
          </CardHeader>
          <CardContent>
            <div className="h-24 rounded bg-slate-200 dark:bg-slate-800" />
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="grid gap-4 lg:grid-cols-[1fr_320px]">
      <Card>
        <CardHeader>
          <CardTitle>Nepal GPA Calculator (NEB & CDC)</CardTitle>
          <CardDescription>
            Compute GPA according to Nepal&apos;s National Curriculum Framework. Select your class to load default subjects and credit hours.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex flex-col gap-2 p-4 rounded-md border border-cyan-100 bg-cyan-50/50 dark:border-cyan-950/20 dark:bg-cyan-950/10 max-w-sm">
            <Field>
              <Label htmlFor="class-select" className="text-cyan-950 dark:text-cyan-200">Select Class</Label>
              <Select
                id="class-select"
                value={selectedClass}
                onChange={(event) => handleClassChange(Number(event.target.value))}
                className="border-cyan-200 focus:border-cyan-500 focus:ring-cyan-500/20 dark:border-cyan-900"
              >
                {Array.from({ length: 12 }, (_, i) => {
                  const num = i + 1;
                  return (
                    <option key={num} value={num}>
                      Class {num} {num >= 11 ? "(+2)" : num === 10 ? "(SEE)" : ""}
                    </option>
                  );
                })}
              </Select>
              <p className="text-xs text-cyan-800/85 dark:text-cyan-400">
                Resets below list to official CDC subjects for Class {selectedClass}.
              </p>
            </Field>
          </div>

          <div className="space-y-4">
            {subjects.map((subject, index) => (
              <motion.div
                key={subject.id}
                layout
                className="grid gap-3 rounded-md border border-slate-200 p-4 dark:border-slate-800 md:grid-cols-[1fr_140px_140px_auto]"
              >
                <Field>
                  <Label htmlFor={`${subject.id}-name`}>Subject name</Label>
                  <Input id={`${subject.id}-name`} value={subject.name} placeholder={`Subject ${index + 1}`} onChange={(event) => updateSubject(subject.id, { name: event.target.value })} />
                  <p className="text-xs text-slate-500 dark:text-slate-400">Course or subject name (e.g. Mathematics, Biology)</p>
                </Field>
                <Field>
                  <Label htmlFor={`${subject.id}-credits`}>Credits</Label>
                  <Input id={`${subject.id}-credits`} type="number" min={0} value={subject.credits} onChange={(event) => updateSubject(subject.id, { credits: Number(event.target.value) })} />
                  <p className="text-xs text-slate-500 dark:text-slate-400">Course weight or credits (e.g. 3, 4)</p>
                </Field>
                <Field>
                  <Label htmlFor={`${subject.id}-grade`}>Grade</Label>
                  <Select id={`${subject.id}-grade`} value={subject.grade} onChange={(event) => updateSubject(subject.id, { grade: event.target.value as Grade })}>
                    {Object.keys(gradePoints).map((grade) => (
                      <option key={grade} value={grade}>{grade}</option>
                    ))}
                  </Select>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Letter grade earned (e.g. A, B+, C)</p>
                </Field>
                <Button type="button" variant="ghost" className="self-end px-3" onClick={() => setSubjects((current) => current.filter((item) => item.id !== subject.id))} aria-label="Remove subject" disabled={subjects.length === 1}>
                  <Trash2 className="h-4 w-4" />
                </Button>
              </motion.div>
            ))}
          </div>

          <div className="flex flex-col gap-2 sm:flex-row">
            <Button type="button" variant="secondary" onClick={() => setSubjects((current) => [...current, defaultSubject()])}>
              <Plus className="h-4 w-4" /> Add subject
            </Button>
            <Button type="button" variant="secondary" onClick={() => toast({ title: "GPA saved", description: "Your subjects are already synced to local storage." })}>
              <Save className="h-4 w-4" /> Save
            </Button>
            <Button type="button" variant="ghost" onClick={() => handleClassChange(selectedClass)}>
              <RotateCcw className="h-4 w-4" /> Reset defaults
            </Button>
          </div>
        </CardContent>
      </Card>

      <div className="space-y-4">
        <Card>
          <CardHeader>
            <CardTitle>Calculated GPA</CardTitle>
            <CardDescription>Based on CDC/NEB credit-weighted formula.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="rounded-lg bg-slate-950 p-6 text-white dark:bg-white dark:text-slate-950">
              <p className="text-sm opacity-75">Current GPA</p>
              <p className="mt-2 text-5xl font-semibold tracking-tight">{gpa.toFixed(2)}</p>
              <div className="mt-4 border-t border-slate-800 pt-4 dark:border-slate-200">
                <span className="inline-flex items-center rounded-full bg-cyan-500/20 px-2.5 py-0.5 text-xs font-semibold text-cyan-400 dark:bg-cyan-500/10 dark:text-cyan-700">
                  {getGpaDescriptor(gpa).grade} · {getGpaDescriptor(gpa).desc}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-semibold">NEB/SEE Grading System</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <table className="w-full text-[11px] text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-500">
                  <th className="p-2">Grade</th>
                  <th className="p-2">GP</th>
                  <th className="p-2">Percent</th>
                  <th className="p-2">Remarks</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-900">
                <tr><td className="p-2 font-medium">A+</td><td className="p-2">4.0</td><td className="p-2">90-100%</td><td className="p-2 text-slate-500">Outstanding</td></tr>
                <tr><td className="p-2 font-medium">A</td><td className="p-2">3.6</td><td className="p-2">80-89%</td><td className="p-2 text-slate-500">Excellent</td></tr>
                <tr><td className="p-2 font-medium">B+</td><td className="p-2">3.2</td><td className="p-2">70-79%</td><td className="p-2 text-slate-500">Very Good</td></tr>
                <tr><td className="p-2 font-medium">B</td><td className="p-2">2.8</td><td className="p-2">60-69%</td><td className="p-2 text-slate-500">Good</td></tr>
                <tr><td className="p-2 font-medium">C+</td><td className="p-2">2.4</td><td className="p-2">50-59%</td><td className="p-2 text-slate-500">Satisfactory</td></tr>
                <tr><td className="p-2 font-medium">C</td><td className="p-2">2.0</td><td className="p-2">40-49%</td><td className="p-2 text-slate-500">Acceptable</td></tr>
                <tr><td className="p-2 font-medium">D</td><td className="p-2">1.6</td><td className="p-2">35-39%</td><td className="p-2 text-slate-500">Basic</td></tr>
                <tr><td className="p-2 font-medium text-red-500">NG</td><td className="p-2 text-red-500">0.0</td><td className="p-2 text-red-500">&lt;35%</td><td className="p-2 text-red-500">Not Graded</td></tr>
              </tbody>
            </table>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
