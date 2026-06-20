"use client";

import Link from "next/link";
import { BarChart3, CalendarCheck, Flame, GraduationCap, Timer, Target } from "lucide-react";
import { motion } from "framer-motion";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { StatCard } from "@/components/stat-card";
import { Progress } from "@/components/ui/progress";
import { storageKeys } from "@/lib/constants";
import { useLocalStorage } from "@/hooks/use-local-storage";
import type { GpaSubject, StudyPlan } from "@/types/studentos";
import { calculateGpa, getCompletionPercentage } from "@/utils/calculators";
import { formatDate } from "@/lib/utils";

import { useEffect, useState } from "react";

export function DashboardClient() {
  const [subjects] = useLocalStorage<GpaSubject[]>(storageKeys.gpaSubjects, []);
  const [plans] = useLocalStorage<StudyPlan[]>(storageKeys.studyPlans, []);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const gpa = calculateGpa(subjects);
  const activePlan = plans[0];
  const completion = activePlan ? getCompletionPercentage(activePlan) : 0;
  const nextTasks = activePlan?.days.filter((day) => !day.completed && day.type !== "exam").slice(0, 4) ?? [];

  if (!mounted) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-44 rounded-lg bg-slate-200 dark:bg-slate-800" />
        <div className="grid gap-4 md:grid-cols-3">
          <div className="h-28 rounded-lg bg-slate-200 dark:bg-slate-800" />
          <div className="h-28 rounded-lg bg-slate-200 dark:bg-slate-800" />
          <div className="h-28 rounded-lg bg-slate-200 dark:bg-slate-800" />
        </div>
        <div className="grid gap-4 lg:grid-cols-[1.35fr_0.65fr]">
          <div className="h-64 rounded-lg bg-slate-200 dark:bg-slate-800" />
          <div className="h-64 rounded-lg bg-slate-200 dark:bg-slate-800" />
        </div>
      </div>
    );
  }

  const tools = [
    { href: "/gpa", label: "GPA Calculator", icon: GraduationCap },
    { href: "/goal-grade", label: "GPA Planner", icon: Target },
    { href: "/attendance", label: "Attendance", icon: CalendarCheck },
    { href: "/planner", label: "Study Planner", icon: BarChart3 },
    { href: "/pomodoro", label: "Pomodoro", icon: Timer },
  ];

  return (
    <div className="space-y-6">
      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-950 sm:p-8"
      >
        <div className="max-w-3xl">
          <p className="text-sm font-medium text-cyan-700 dark:text-cyan-300">Student workspace</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-950 dark:text-slate-50 sm:text-4xl">
            Welcome back to StudentOS
          </h1>
          <p className="mt-3 text-base leading-7 text-slate-600 dark:text-slate-300">
            Track academic performance, protect attendance, plan exam prep, and run focused sessions from one workspace.
          </p>
        </div>
      </motion.section>

      <section className="grid gap-4 md:grid-cols-3">
        <StatCard title="Current GPA" value={gpa.toFixed(2)} detail={`${subjects.length} saved subjects`} icon={GraduationCap} />
        <StatCard title="Attendance" value="--" detail="Open attendance to calculate" icon={CalendarCheck} />
        <StatCard title="Study streak" value={activePlan ? `${Math.round(completion)}%` : "0%"} detail="Active plan completion" icon={Flame} />
      </section>

      <section className="grid gap-4 lg:grid-cols-[1.35fr_0.65fr]">
        <Card>
          <CardHeader>
            <CardTitle>Upcoming study tasks</CardTitle>
            <CardDescription>{activePlan ? `${activePlan.subject} plan due ${formatDate(activePlan.examDate)}` : "Create a study plan to populate your schedule."}</CardDescription>
          </CardHeader>
          <CardContent>
            {activePlan ? (
              <div className="space-y-4">
                <Progress value={completion} />
                <div className="grid gap-3 sm:grid-cols-2">
                  {nextTasks.map((task) => (
                    <div key={task.id} className="rounded-md border border-slate-200 p-4 dark:border-slate-800">
                      <p className="text-sm font-medium">{task.title}</p>
                      <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{formatDate(task.date)} · {task.hours}h</p>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="rounded-md border border-dashed border-slate-300 p-8 text-center text-sm text-slate-500 dark:border-slate-700 dark:text-slate-400">
                No study tasks yet.
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Quick access</CardTitle>
            <CardDescription>Open a tool and continue where you left off.</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-2">
            {tools.map((tool) => {
              const Icon = tool.icon;
              return (
                <Link
                  key={tool.href}
                  href={tool.href}
                  className="flex items-center gap-3 rounded-md border border-slate-200 p-3 text-sm font-medium transition hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-900"
                >
                  <Icon className="h-4 w-4 text-cyan-600" aria-hidden="true" />
                  {tool.label}
                </Link>
              );
            })}
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
