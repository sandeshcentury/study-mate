import type { gradePoints, targetAttendanceOptions } from "@/lib/constants";

export type Grade = keyof typeof gradePoints;

export interface GpaSubject {
  id: string;
  name: string;
  credits: number;
  grade: Grade;
}

export interface AttendanceInput {
  totalClasses: number;
  attendedClasses: number;
  targetPercentage: (typeof targetAttendanceOptions)[number];
}

export interface AttendanceResult {
  percentage: number;
  classesCanMiss: number;
  classesNeeded: number;
}

export interface GoalGradeInput {
  currentGrade: number;
  finalWeight: number;
  desiredGrade: number;
}

export interface StudyPlanInput {
  subject: string;
  examDate: string;
  chapters: number;
  dailyHours: number;
}

export interface StudyPlanDay {
  id: string;
  date: string;
  title: string;
  type: "study" | "revision" | "exam";
  hours: number;
  completed: boolean;
}

export interface StudyPlan {
  id: string;
  subject: string;
  examDate: string;
  chapters: number;
  dailyHours: number;
  createdAt: string;
  days: StudyPlanDay[];
}

export interface UserPreferences {
  theme: "light" | "dark" | "system";
  colorTheme: "classic" | "rose" | "ocean" | "play" | "forest" | "sunset" | "lavender" | "mono";
  studentName: string;
}

export interface PomodoroSettings {
  focusMinutes: number;
  breakMinutes: number;
}
