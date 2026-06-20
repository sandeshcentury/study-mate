import { gradePoints } from "@/lib/constants";
import type {
  AttendanceInput,
  AttendanceResult,
  GoalGradeInput,
  GpaSubject,
  StudyPlan,
  StudyPlanDay,
  StudyPlanInput,
} from "@/types/studentos";
import { createId } from "@/lib/utils";

export function calculateGpa(subjects: GpaSubject[]) {
  const totals = subjects.reduce(
    (acc, subject) => {
      const credits = Number(subject.credits) || 0;
      return {
        credits: acc.credits + credits,
        points: acc.points + credits * gradePoints[subject.grade],
      };
    },
    { credits: 0, points: 0 },
  );

  return totals.credits === 0 ? 0 : totals.points / totals.credits;
}

export function calculateGoalGrade(input: GoalGradeInput) {
  const remainingWeight = input.finalWeight / 100;
  const currentWeight = 1 - remainingWeight;

  if (remainingWeight <= 0) {
    return Number.POSITIVE_INFINITY;
  }

  return (input.desiredGrade - input.currentGrade * currentWeight) / remainingWeight;
}

export function calculateAttendance(input: AttendanceInput): AttendanceResult {
  const total = Math.max(input.totalClasses, 0);
  const attended = Math.min(Math.max(input.attendedClasses, 0), total);
  const target = input.targetPercentage / 100;
  const percentage = total === 0 ? 0 : (attended / total) * 100;

  let classesCanMiss = 0;
  while (total + classesCanMiss + 1 > 0) {
    const nextMisses = classesCanMiss + 1;
    const projected = attended / (total + nextMisses);
    if (projected < target) break;
    classesCanMiss = nextMisses;
  }

  let classesNeeded = 0;
  while (total + classesNeeded === 0 || (attended + classesNeeded) / (total + classesNeeded) < target) {
    classesNeeded += 1;
    if (classesNeeded > 1000) break;
  }

  return { percentage, classesCanMiss, classesNeeded };
}

export function generateStudyPlan(input: StudyPlanInput): StudyPlan {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const examDate = new Date(`${input.examDate}T00:00:00`);
  const msPerDay = 24 * 60 * 60 * 1000;
  const availableDays = Math.max(1, Math.ceil((examDate.getTime() - today.getTime()) / msPerDay));
  const revisionDays = Math.min(3, Math.max(1, Math.floor(availableDays * 0.2)));
  const studyDays = Math.max(1, availableDays - revisionDays);
  const chaptersPerDay = Math.ceil(input.chapters / studyDays);
  const days: StudyPlanDay[] = [];
  let chapter = 1;

  for (let index = 0; index < availableDays; index += 1) {
    const date = new Date(today);
    date.setDate(today.getDate() + index);
    const isRevision = index >= studyDays;
    const title = isRevision
      ? `Revision block ${index - studyDays + 1}`
      : `Chapters ${chapter}-${Math.min(input.chapters, chapter + chaptersPerDay - 1)}`;

    days.push({
      id: createId("plan-day"),
      date: date.toISOString().slice(0, 10),
      title,
      type: isRevision ? ("revision" as const) : ("study" as const),
      hours: input.dailyHours,
      completed: false,
    });

    if (!isRevision) {
      chapter += chaptersPerDay;
    }
  }

  days.push({
    id: createId("plan-day"),
    date: input.examDate,
    title: "Exam day",
    type: "exam",
    hours: 0,
    completed: false,
  });

  return {
    id: createId("study-plan"),
    subject: input.subject,
    examDate: input.examDate,
    chapters: input.chapters,
    dailyHours: input.dailyHours,
    createdAt: new Date().toISOString(),
    days,
  };
}

export function getCompletionPercentage(plan: StudyPlan) {
  const trackableDays = plan.days.filter((day) => day.type !== "exam");
  if (trackableDays.length === 0) return 0;
  return (trackableDays.filter((day) => day.completed).length / trackableDays.length) * 100;
}
