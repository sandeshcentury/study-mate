"use client";

import { useEffect } from "react";
import { BookOpenCheck, Plus, RotateCcw, Save, Trash2 } from "lucide-react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Field, Label, Select } from "@/components/ui/form";
import { gradeBoundaries, gradePoints, nepalCurriculum, nepalSubjectOptions, storageKeys } from "@/lib/constants";
import { createId } from "@/lib/utils";
import { useLocalStorage } from "@/hooks/use-local-storage";
import type { Grade, GpaSubject } from "@/types/studentos";
import { calculateGpa } from "@/utils/calculators";
import { useToast } from "@/components/ui/toast";

function getGpaDescriptor(val: number) {
  return gradeBoundaries.find((boundary) => val >= boundary.gp) ?? gradeBoundaries[gradeBoundaries.length - 1];
}

function getClassCatalog(classNum: number) {
  return nepalSubjectOptions[classNum] || nepalCurriculum[classNum] || [];
}

function getDefaultSubjects(classNum: number): GpaSubject[] {
  const catalog = getClassCatalog(classNum);
  const list = catalog.filter((item) => item.category === "compulsory" || (classNum <= 8 && item.category === "local"));
  return list.map((item) => ({
    id: createId("subject"),
    name: item.name,
    credits: item.credits,
    grade: "A",
  }));
}

function normalizeSubjects(classNum: number, list: GpaSubject[]): GpaSubject[] {
  const catalog = getClassCatalog(classNum);
  const officialByName = new Map(catalog.map((item) => [item.name.toLowerCase(), item]));
  const normalized = list
    .map((subject) => {
      const official = officialByName.get(subject.name.trim().toLowerCase());
      return official ? { ...subject, name: official.name, credits: official.credits } : null;
    })
    .filter((subject): subject is GpaSubject => Boolean(subject));

  return normalized.length > 0 ? normalized : getDefaultSubjects(classNum);
}

export function GpaCalculator() {
  const [selectedClass, setSelectedClass] = useLocalStorage<number>(storageKeys.selectedClass, 12);
  const [selectedCatalogSubject, setSelectedCatalogSubject] = useLocalStorage<string>("studentos:gpa-selected-catalog-subject", "");

  const [subjects, setSubjects, isLoaded] = useLocalStorage<GpaSubject[]>(
    storageKeys.gpaSubjects,
    getDefaultSubjects(12)
  );
  const { toast } = useToast();
  const officialSubjects = normalizeSubjects(selectedClass, subjects);
  const gpa = calculateGpa(officialSubjects);
  const totalCredits = officialSubjects.reduce((sum, subject) => sum + (Number(subject.credits) || 0), 0);
  const selectedClassOptions = getClassCatalog(selectedClass);
  const selectedSubjectNames = new Set(officialSubjects.map((subject) => subject.name.trim().toLowerCase()).filter(Boolean));
  const addableSubjects = selectedClassOptions.filter((subject) => !selectedSubjectNames.has(subject.name.toLowerCase()));
  const subjectToAdd = addableSubjects.find((subject) => subject.name === selectedCatalogSubject) ?? addableSubjects[0];

  useEffect(() => {
    if (!isLoaded) return;
    const normalized = normalizeSubjects(selectedClass, subjects);
    const hasChanged =
      normalized.length !== subjects.length ||
      normalized.some((subject, index) => {
        const current = subjects[index];
        return !current || subject.name !== current.name || subject.credits !== current.credits;
      });

    if (hasChanged) {
      setSubjects(normalized);
    }
  }, [isLoaded, selectedClass, subjects, setSubjects]);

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

  function addSubjectFromCatalog() {
    if (!subjectToAdd) {
      toast({
        title: "All listed subjects added",
        description: "Credit hours are locked to the official Nepal curriculum list.",
      });
      return;
    }

    setSubjects((current) => [
      ...current,
      {
        id: createId("subject"),
        name: subjectToAdd.name,
        credits: subjectToAdd.credits,
        grade: "A",
      },
    ]);
    setSelectedCatalogSubject("");
  }

  if (!isLoaded) {
    return (
      <div className="grid gap-4 lg:grid-cols-[320px_1fr] animate-pulse">
        <Card>
          <CardHeader>
            <div className="h-6 w-32 rounded bg-[var(--surface-soft)]" />
            <div className="mt-2 h-4 w-64 rounded bg-[var(--surface-soft)]" />
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="h-20 w-full max-w-sm rounded bg-[var(--surface-soft)]" />
            {[1, 2].map((i) => (
              <div key={i} className="grid gap-3 rounded-md border border-[var(--border)] p-4 md:grid-cols-[1fr_140px_140px_auto]">
                <div className="space-y-2">
                  <div className="h-4 w-20 rounded bg-[var(--surface-soft)]" />
                  <div className="h-10 rounded bg-[var(--surface-soft)]" />
                  <div className="h-3 w-40 rounded bg-[var(--surface-soft)]" />
                </div>
                <div className="space-y-2">
                  <div className="h-4 w-12 rounded bg-[var(--surface-soft)]" />
                  <div className="h-10 rounded bg-[var(--surface-soft)]" />
                  <div className="h-3 w-32 rounded bg-[var(--surface-soft)]" />
                </div>
                <div className="space-y-2">
                  <div className="h-4 w-12 rounded bg-[var(--surface-soft)]" />
                  <div className="h-10 rounded bg-[var(--surface-soft)]" />
                  <div className="h-3 w-32 rounded bg-[var(--surface-soft)]" />
                </div>
                <div className="h-10 w-10 self-end rounded bg-[var(--surface-soft)]" />
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="h-6 w-32 rounded bg-[var(--surface-soft)]" />
            <div className="mt-2 h-4 w-48 rounded bg-[var(--surface-soft)]" />
          </CardHeader>
          <CardContent>
            <div className="h-24 rounded bg-[var(--surface-soft)]" />
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="grid gap-4 lg:grid-cols-[320px_1fr]">
      <aside className="space-y-4 lg:sticky lg:top-4 lg:self-start">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-semibold">NEB/SEE Grading System</CardTitle>
            <CardDescription>Grade points used for the calculator.</CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            <table className="w-full border-collapse text-left text-[11px]">
              <thead>
                <tr className="border-b border-[var(--border)] bg-[var(--surface-soft)] text-slate-500">
                  <th className="p-2">Grade</th>
                  <th className="p-2">GP</th>
                  <th className="p-2">Percent</th>
                  <th className="p-2">Remarks</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-900">
                {gradeBoundaries.map((boundary) => (
                  <tr key={boundary.grade}>
                    <td className={boundary.grade === "NG" ? "p-2 font-medium text-red-500" : "p-2 font-medium"}>{boundary.grade}</td>
                    <td className={boundary.grade === "NG" ? "p-2 text-red-500" : "p-2"}>{boundary.gp.toFixed(1)}</td>
                    <td className={boundary.grade === "NG" ? "p-2 text-red-500" : "p-2"}>
                      {boundary.grade === "NG" ? "<35%" : `${boundary.minPct}-${boundary.maxPct}%`}
                    </td>
                    <td className={boundary.grade === "NG" ? "p-2 text-red-500" : "p-2 text-slate-500"}>{boundary.desc}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>GPA Calculator Result</CardTitle>
            <CardDescription>Credit-hour weighted CDC/NEB result.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="rounded-md bg-[var(--surface-strong)] p-5 text-[var(--surface-strong-foreground)]">
              <p className="text-sm opacity-75">Current GPA calculator score</p>
              <p className="mt-2 text-5xl font-semibold tracking-tight">{gpa.toFixed(2)}</p>
              <div className="mt-4 border-t border-[color-mix(in_srgb,var(--surface-strong-foreground)_25%,transparent)] pt-4">
                <span className="inline-flex items-center rounded-full bg-[var(--accent-muted)] px-2.5 py-0.5 text-xs font-semibold text-[var(--accent-muted-foreground)]">
                  {getGpaDescriptor(gpa).grade} · {getGpaDescriptor(gpa).desc}
                </span>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2 text-sm">
              <div className="rounded-md border border-[var(--border)] p-3">
                <p className="text-xs text-slate-500 dark:text-slate-400">Subjects</p>
                <p className="mt-1 text-lg font-semibold">{officialSubjects.length}</p>
              </div>
              <div className="rounded-md border border-[var(--border)] p-3">
                <p className="text-xs text-slate-500 dark:text-slate-400">Credit hours</p>
                <p className="mt-1 text-lg font-semibold">{totalCredits}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </aside>

      <Card>
        <CardHeader>
          <CardTitle>Nepal GPA Calculator</CardTitle>
          <CardDescription>
            Choose your class, add the subjects your school offers, then enter the grade earned in each subject.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid gap-3 rounded-md border border-[var(--accent)] bg-[var(--accent-muted)] p-4 md:grid-cols-[220px_1fr_auto]">
            <Field>
              <Label htmlFor="class-select" className="text-[var(--accent-muted-foreground)]">Select Class</Label>
              <Select
                id="class-select"
                value={selectedClass}
                onChange={(event) => handleClassChange(Number(event.target.value))}
                className="border-[var(--accent)]"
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
            </Field>
            <Field>
              <Label htmlFor="subject-catalog" className="text-[var(--accent-muted-foreground)]">Add government curriculum subject</Label>
              <Select
                id="subject-catalog"
                value={selectedCatalogSubject}
                onChange={(event) => setSelectedCatalogSubject(event.target.value)}
                className="border-[var(--accent)]"
                disabled={addableSubjects.length === 0}
              >
                {addableSubjects.length === 0 ? (
                  <option value="">All listed subjects are added</option>
                ) : (
                  addableSubjects.map((subject) => (
                    <option key={`${subject.name}-${subject.credits}`} value={subject.name}>
                      {subject.name} · {subject.credits} credit hours{subject.category ? ` · ${subject.category}` : ""}
                    </option>
                  ))
                )}
              </Select>
            </Field>
            <Button type="button" className="self-end" onClick={addSubjectFromCatalog} disabled={addableSubjects.length === 0}>
              <BookOpenCheck className="h-4 w-4" /> Add
            </Button>
          </div>

          <div className="space-y-4">
            {officialSubjects.map((subject, index) => (
              <motion.div
                key={subject.id}
                layout
                className="grid gap-3 rounded-md border border-[var(--border)] bg-[var(--surface)] p-4 md:grid-cols-[1fr_140px_140px_auto]"
              >
                <Field>
                  <Label htmlFor={`${subject.id}-name`}>Subject name</Label>
                  <div id={`${subject.id}-name`} className="flex min-h-10 items-center rounded-md border border-[var(--border)] bg-[var(--surface-soft)] px-3 text-sm font-medium">
                    {subject.name || `Subject ${index + 1}`}
                  </div>
                </Field>
                <Field>
                  <Label htmlFor={`${subject.id}-credits`}>Credit hours</Label>
                  <div id={`${subject.id}-credits`} className="flex min-h-10 items-center rounded-md border border-[var(--border)] bg-[var(--surface-soft)] px-3 text-sm font-semibold">
                    {subject.credits}
                  </div>
                </Field>
                <Field>
                  <Label htmlFor={`${subject.id}-grade`}>Your grade</Label>
                  <Select id={`${subject.id}-grade`} value={subject.grade} onChange={(event) => updateSubject(subject.id, { grade: event.target.value as Grade })}>
                    {Object.keys(gradePoints).map((grade) => (
                      <option key={grade} value={grade}>{grade}</option>
                    ))}
                  </Select>
                </Field>
                <Button type="button" variant="ghost" className="self-end px-3" onClick={() => setSubjects((current) => current.filter((item) => item.id !== subject.id))} aria-label="Remove subject" disabled={officialSubjects.length === 1}>
                  <Trash2 className="h-4 w-4" />
                </Button>
              </motion.div>
            ))}
          </div>

          <div className="flex flex-col gap-2 sm:flex-row">
            <Button type="button" variant="secondary" onClick={addSubjectFromCatalog} disabled={addableSubjects.length === 0}>
              <Plus className="h-4 w-4" /> Add subject
            </Button>
            <Button type="button" variant="secondary" onClick={() => toast({ title: "GPA calculator saved", description: "Your subjects are already synced to local storage." })}>
              <Save className="h-4 w-4" /> Save
            </Button>
            <Button type="button" variant="ghost" onClick={() => handleClassChange(selectedClass)}>
              <RotateCcw className="h-4 w-4" /> Reset defaults
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
