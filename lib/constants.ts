import {
  BarChart3,
  CalendarCheck,
  GraduationCap,
  LayoutDashboard,
  Settings,
  Target,
  Timer,
} from "lucide-react";

export const APP_NAME = "StudentOS";

export const navItems = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/gpa", label: "GPA", icon: GraduationCap },
  { href: "/goal-grade", label: "GPA Planner", icon: Target },
  { href: "/attendance", label: "Attendance", icon: CalendarCheck },
  { href: "/planner", label: "Planner", icon: BarChart3 },
  { href: "/pomodoro", label: "Pomodoro", icon: Timer },
  { href: "/settings", label: "Settings", icon: Settings },
] as const;

export const gradePoints = {
  "A+": 4.0,
  A: 3.6,
  "B+": 3.2,
  B: 2.8,
  "C+": 2.4,
  C: 2.0,
  D: 1.6,
  NG: 0.0,
} as const;

export const targetAttendanceOptions = [75, 80, 85, 90] as const;

export const storageKeys = {
  gpaSubjects: "studentos:gpa-subjects",
  studyPlans: "studentos:study-plans",
  preferences: "studentos:preferences",
  pomodoro: "studentos:pomodoro",
  selectedClass: "studentos:selected-class",
  subjectRatings: "studentos:subject-ratings",
} as const;

// Theory marks total per class group (Nepal CDC/NEB)
// Class 1-8: out of 50 | Class 9-12: out of 75
export function getTheoryTotal(classNum: number): number {
  return classNum <= 8 ? 50 : 75;
}

// Grade boundaries (percentage-based)
export const gradeBoundaries: Array<{ grade: string; gp: number; minPct: number; maxPct: number; desc: string }> = [
  { grade: "A+", gp: 4.0, minPct: 90, maxPct: 100, desc: "Outstanding" },
  { grade: "A",  gp: 3.6, minPct: 80, maxPct: 89,  desc: "Excellent" },
  { grade: "B+", gp: 3.2, minPct: 70, maxPct: 79,  desc: "Very Good" },
  { grade: "B",  gp: 2.8, minPct: 60, maxPct: 69,  desc: "Good" },
  { grade: "C+", gp: 2.4, minPct: 50, maxPct: 59,  desc: "Satisfactory" },
  { grade: "C",  gp: 2.0, minPct: 40, maxPct: 49,  desc: "Acceptable" },
  { grade: "D",  gp: 1.6, minPct: 35, maxPct: 39,  desc: "Basic" },
  { grade: "NG", gp: 0.0, minPct: 0,  maxPct: 34,  desc: "Not Graded" },
];

export interface DefaultSubject {
  name: string;
  credits: number;
}

export const nepalCurriculum: Record<number, DefaultSubject[]> = {
  1: [
    { name: "Language Skill Development (Nepali)", credits: 5 },
    { name: "Language Skill Development (English)", credits: 4 },
    { name: "Mathematical Skill Development", credits: 4 },
    { name: "Science, Health, and Physical Education", credits: 4 },
    { name: "Social Studies, Character Development, & Creative Arts", credits: 4 },
    { name: "Mother Tongue / Local Subject", credits: 5 },
  ],
  2: [
    { name: "Language Skill Development (Nepali)", credits: 5 },
    { name: "Language Skill Development (English)", credits: 4 },
    { name: "Mathematical Skill Development", credits: 4 },
    { name: "Science, Health, and Physical Education", credits: 4 },
    { name: "Social Studies, Character Development, & Creative Arts", credits: 4 },
    { name: "Mother Tongue / Local Subject", credits: 5 },
  ],
  3: [
    { name: "Language Skill Development (Nepali)", credits: 5 },
    { name: "Language Skill Development (English)", credits: 4 },
    { name: "Mathematical Skill Development", credits: 4 },
    { name: "Science, Health, and Physical Education", credits: 4 },
    { name: "Social Studies, Character Development, & Creative Arts", credits: 4 },
    { name: "Mother Tongue / Local Subject", credits: 5 },
  ],
  4: [
    { name: "Nepali", credits: 5 },
    { name: "English", credits: 5 },
    { name: "Mathematics", credits: 5 },
    { name: "Science and Technology", credits: 5 },
    { name: "Social Studies and Human Values", credits: 5 },
    { name: "Health, Physical Education, and Creative Arts", credits: 3 },
    { name: "Mother Tongue / Local Subject", credits: 4 },
  ],
  5: [
    { name: "Nepali", credits: 5 },
    { name: "English", credits: 5 },
    { name: "Mathematics", credits: 5 },
    { name: "Science and Technology", credits: 5 },
    { name: "Social Studies and Human Values", credits: 5 },
    { name: "Health, Physical Education, and Creative Arts", credits: 3 },
    { name: "Mother Tongue / Local Subject", credits: 4 },
  ],
  6: [
    { name: "Nepali", credits: 5 },
    { name: "English", credits: 5 },
    { name: "Mathematics", credits: 5 },
    { name: "Science and Technology", credits: 5 },
    { name: "Social Studies and Human Value Education", credits: 5 },
    { name: "Health, Physical, and Creative Arts", credits: 3 },
    { name: "Mother Tongue / Local Subject", credits: 4 },
  ],
  7: [
    { name: "Nepali", credits: 5 },
    { name: "English", credits: 5 },
    { name: "Mathematics", credits: 5 },
    { name: "Science and Technology", credits: 5 },
    { name: "Social Studies and Human Value Education", credits: 5 },
    { name: "Health, Physical, and Creative Arts", credits: 3 },
    { name: "Mother Tongue / Local Subject", credits: 4 },
  ],
  8: [
    { name: "Nepali", credits: 5 },
    { name: "English", credits: 5 },
    { name: "Mathematics", credits: 5 },
    { name: "Science and Technology", credits: 5 },
    { name: "Social Studies and Human Value Education", credits: 5 },
    { name: "Health, Physical, and Creative Arts", credits: 3 },
    { name: "Mother Tongue / Local Subject", credits: 4 },
  ],
  9: [
    { name: "Compulsory Nepali", credits: 5 },
    { name: "Compulsory English", credits: 5 },
    { name: "Compulsory Mathematics", credits: 5 },
    { name: "Science and Technology", credits: 5 },
    { name: "Social Studies", credits: 5 },
    { name: "Optional I (e.g. Optional Mathematics)", credits: 5 },
    { name: "Optional II (e.g. Computer Science)", credits: 5 },
  ],
  10: [
    { name: "Compulsory Nepali", credits: 5 },
    { name: "Compulsory English", credits: 5 },
    { name: "Compulsory Mathematics", credits: 5 },
    { name: "Science and Technology", credits: 5 },
    { name: "Social Studies", credits: 5 },
    { name: "Optional I (e.g. Optional Mathematics)", credits: 5 },
    { name: "Optional II (e.g. Computer Science)", credits: 5 },
  ],
  11: [
    { name: "Compulsory English", credits: 4 },
    { name: "Compulsory Nepali", credits: 3 },
    { name: "Compulsory Social Studies and Life Skill", credits: 5 },
    { name: "Optional I (e.g., Physics / Accountancy)", credits: 5 },
    { name: "Optional II (e.g., Chemistry / Economics)", credits: 5 },
    { name: "Optional III (e.g., Mathematics / Biology)", credits: 5 },
  ],
  12: [
    { name: "Compulsory English", credits: 4 },
    { name: "Compulsory Nepali", credits: 3 },
    { name: "Compulsory Life Skill Education", credits: 5 },
    { name: "Optional I (e.g., Physics / Accountancy)", credits: 5 },
    { name: "Optional II (e.g., Chemistry / Economics)", credits: 5 },
    { name: "Optional III (e.g., Mathematics / Biology)", credits: 5 },
  ],
};
