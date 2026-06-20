"use client";

import { useState, useMemo } from "react";
import { Star, RefreshCw, ChevronDown, ChevronUp, Info } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  nepalCurriculum,
  storageKeys,
  getTheoryTotal,
  gradeBoundaries,
} from "@/lib/constants";
import { useLocalStorage } from "@/hooks/use-local-storage";
import { cn } from "@/lib/utils";

// ─── Types ────────────────────────────────────────────────────────────────────

interface SubjectEntry {
  name: string;
  credits: number;
  rating: number; // 1-5
}

interface SubjectResult {
  name: string;
  credits: number;
  rating: number;
  grade: string;
  gp: number;
  desc: string;
  minMarks: number;
  maxMarks: number;
  theoryTotal: number;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

const PASSING_GRADES = gradeBoundaries.filter((b) => b.gp >= 1.6); // D and above
const GPA_PRESETS = [
  { label: "D", gp: 1.6, color: "bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300" },
  { label: "C+", gp: 2.4, color: "bg-amber-100 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300" },
  { label: "B", gp: 2.8, color: "bg-orange-100 dark:bg-orange-950/40 text-orange-700 dark:text-orange-300" },
  { label: "B+", gp: 3.2, color: "bg-blue-100 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300" },
  { label: "A", gp: 3.6, color: "bg-emerald-100 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300" },
  { label: "A+", gp: 4.0, color: "bg-cyan-100 dark:bg-cyan-950/40 text-cyan-700 dark:text-cyan-300" },
];

const RATING_LABELS: Record<number, string> = {
  1: "Very Weak",
  2: "Weak",
  3: "Average",
  4: "Strong",
  5: "Very Strong",
};

const RATING_COLORS: Record<number, string> = {
  1: "text-red-500",
  2: "text-orange-500",
  3: "text-amber-500",
  4: "text-blue-500",
  5: "text-emerald-500",
};

/**
 * Given a sorted list of subjects (by rating desc) and a target GPA,
 * assigns recommended grades so the credit-weighted GPA meets the target.
 */
function assignGrades(subjects: SubjectEntry[], targetGpa: number, theoryTotal: number): SubjectResult[] {
  const n = subjects.length;
  if (n === 0) return [];

  // Map rating 1-5 → candidate grade index (higher rating = higher grade)
  // We'll start with an assignment proportional to rating, then adjust.
  const totalCredits = subjects.reduce((s, sub) => s + sub.credits, 0);

  // Initial grade assignment based on rating (scaled to passing grades array)
  // rating 5 → A+ (index 0), rating 1 → D (index 6)
  function ratingToGradeIndex(rating: number): number {
    // rating 5 → 0 (A+), rating 1 → 6 (D)
    return Math.round(((5 - rating) / 4) * (PASSING_GRADES.length - 1));
  }

  let indices = subjects.map((sub) => ratingToGradeIndex(sub.rating));

  // Calculate current GPA from assigned grades
  function calcGpa(idxArr: number[]): number {
    let totalPoints = 0;
    for (let i = 0; i < n; i++) {
      totalPoints += subjects[i].credits * PASSING_GRADES[idxArr[i]].gp;
    }
    return totalCredits === 0 ? 0 : totalPoints / totalCredits;
  }

  // Iteratively bump up the weakest subjects (from strongest rated) to reach target
  let iters = 0;
  while (calcGpa(indices) < targetGpa - 0.001 && iters < 200) {
    // Find subject with highest rating that can still be bumped up (index > 0)
    let bestCandidate = -1;
    let bestRating = -1;
    for (let i = 0; i < n; i++) {
      if (indices[i] > 0 && subjects[i].rating > bestRating) {
        bestRating = subjects[i].rating;
        bestCandidate = i;
      }
    }
    if (bestCandidate === -1) break;
    indices[bestCandidate] -= 1;
    iters++;
  }

  // Iteratively pull down highest grades (from weakest) if GPA greatly exceeds target
  iters = 0;
  while (calcGpa(indices) > targetGpa + 0.15 && iters < 200) {
    // Pull down the subject with lowest rating that can still be pulled down
    let worstCandidate = -1;
    let worstRating = 999;
    for (let i = 0; i < n; i++) {
      if (indices[i] < PASSING_GRADES.length - 1 && subjects[i].rating < worstRating) {
        worstRating = subjects[i].rating;
        worstCandidate = i;
      }
    }
    if (worstCandidate === -1) break;
    indices[worstCandidate] += 1;
    iters++;
  }

  return subjects.map((sub, i) => {
    const boundary = PASSING_GRADES[indices[i]];
    const minMarks = Math.ceil((boundary.minPct / 100) * theoryTotal);
    const maxMarks = Math.floor((boundary.maxPct / 100) * theoryTotal);
    return {
      name: sub.name,
      credits: sub.credits,
      rating: sub.rating,
      grade: boundary.grade,
      gp: boundary.gp,
      desc: boundary.desc,
      minMarks,
      maxMarks: Math.min(maxMarks, theoryTotal),
      theoryTotal,
    };
  });
}

// ─── Star Rating Component ────────────────────────────────────────────────────

function StarRating({ value, onChange }: { value: number; onChange: (v: number) => void }) {
  const [hovered, setHovered] = useState(0);
  return (
    <div className="flex items-center gap-0.5" onMouseLeave={() => setHovered(0)}>
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type="button"
          aria-label={`Rate ${star} stars`}
          onMouseEnter={() => setHovered(star)}
          onClick={() => onChange(star)}
          className="p-0.5 transition-transform hover:scale-110 focus:outline-none"
        >
          <Star
            className={cn(
              "h-4 w-4 transition-colors",
              (hovered || value) >= star
                ? "fill-amber-400 text-amber-400"
                : "fill-transparent text-slate-300 dark:text-slate-600",
            )}
          />
        </button>
      ))}
    </div>
  );
}

// ─── Result Card ──────────────────────────────────────────────────────────────

const GRADE_COLORS: Record<string, string> = {
  "A+": "border-l-cyan-500 bg-cyan-50/50 dark:bg-cyan-950/10",
  "A":  "border-l-emerald-500 bg-emerald-50/50 dark:bg-emerald-950/10",
  "B+": "border-l-blue-500 bg-blue-50/50 dark:bg-blue-950/10",
  "B":  "border-l-indigo-500 bg-indigo-50/50 dark:bg-indigo-950/10",
  "C+": "border-l-orange-500 bg-orange-50/50 dark:bg-orange-950/10",
  "C":  "border-l-amber-500 bg-amber-50/50 dark:bg-amber-950/10",
  "D":  "border-l-red-400 bg-red-50/50 dark:bg-red-950/10",
  "NG": "border-l-red-600 bg-red-100/50 dark:bg-red-950/20",
};

const GRADE_BADGE_COLORS: Record<string, string> = {
  "A+": "bg-cyan-500 text-white",
  "A":  "bg-emerald-500 text-white",
  "B+": "bg-blue-500 text-white",
  "B":  "bg-indigo-500 text-white",
  "C+": "bg-orange-400 text-white",
  "C":  "bg-amber-500 text-white",
  "D":  "bg-red-400 text-white",
  "NG": "bg-red-600 text-white",
};

function ResultCard({ result }: { result: SubjectResult }) {
  const barPct = Math.round((result.minMarks / result.theoryTotal) * 100);
  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn(
        "rounded-lg border-l-4 border border-slate-200 dark:border-slate-800 p-4 space-y-2",
        GRADE_COLORS[result.grade] ?? "border-l-slate-400",
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="text-sm font-semibold leading-tight">{result.name}</p>
          <p className={cn("text-xs mt-0.5", RATING_COLORS[result.rating])}>
            {Array.from({ length: result.rating }, (_, i) => "★").join("")}{"☆".repeat(5 - result.rating)} {RATING_LABELS[result.rating]}
          </p>
        </div>
        <span className={cn("shrink-0 rounded-full px-2.5 py-0.5 text-xs font-bold", GRADE_BADGE_COLORS[result.grade] ?? "bg-slate-500 text-white")}>
          {result.grade}
        </span>
      </div>
      <div className="space-y-1">
        <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
          <span>Min. theory marks needed</span>
          <span className="font-semibold text-slate-800 dark:text-slate-200">
            {result.minMarks}–{result.maxMarks} / {result.theoryTotal}
          </span>
        </div>
        <div className="h-1.5 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
          <motion.div
            className={cn("h-full rounded-full", GRADE_BADGE_COLORS[result.grade] ?? "bg-slate-400")}
            initial={{ width: 0 }}
            animate={{ width: `${barPct}%` }}
            transition={{ duration: 0.5, ease: "easeOut" }}
          />
        </div>
        <p className="text-[10px] text-slate-400 dark:text-slate-500">
          {result.desc} · {result.gp.toFixed(1)} GP · {result.minMarks} marks achieves {result.grade}
        </p>
      </div>
    </motion.div>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────

export function GpaPlanner() {
  const [selectedClass, , classLoaded] = useLocalStorage<number>(storageKeys.selectedClass, 12);
  const [ratingsMap, setRatingsMap, ratingsLoaded] = useLocalStorage<Record<string, number>>(
    storageKeys.subjectRatings,
    {},
  );
  const [targetGpa, setTargetGpa] = useState(3.6);
  const [showInfo, setShowInfo] = useState(false);

  // Build subject entries for the selected class
  const curriculumSubjects = useMemo(() => {
    const list = nepalCurriculum[selectedClass] ?? [];
    return list.map((s) => ({
      name: s.name,
      credits: s.credits,
      rating: ratingsMap[s.name] ?? 3, // default Average
    }));
  }, [selectedClass, ratingsMap]);

  const theoryTotal = getTheoryTotal(selectedClass);

  const results = useMemo(
    () => assignGrades(curriculumSubjects, targetGpa, theoryTotal),
    [curriculumSubjects, targetGpa, theoryTotal],
  );

  const achievedGpa = useMemo(() => {
    const totalCredits = results.reduce((s, r) => s + r.credits, 0);
    const totalPoints = results.reduce((s, r) => s + r.credits * r.gp, 0);
    return totalCredits === 0 ? 0 : totalPoints / totalCredits;
  }, [results]);

  const gpaDescriptor = gradeBoundaries.find((b) => achievedGpa >= b.gp) ?? gradeBoundaries[gradeBoundaries.length - 1];

  function updateRating(name: string, rating: number) {
    setRatingsMap((prev) => ({ ...prev, [name]: rating }));
  }

  function resetRatings() {
    const reset: Record<string, number> = {};
    curriculumSubjects.forEach((s) => { reset[s.name] = 3; });
    setRatingsMap(reset);
  }

  if (!classLoaded || !ratingsLoaded) {
    return (
      <div className="grid gap-4 xl:grid-cols-[1fr_300px] animate-pulse">
        <Card>
          <CardHeader>
            <div className="h-6 w-48 rounded bg-slate-200 dark:bg-slate-800" />
            <div className="mt-2 h-4 w-72 rounded bg-slate-200 dark:bg-slate-800" />
          </CardHeader>
          <CardContent className="space-y-4">
            {[1,2,3,4].map((i) => (
              <div key={i} className="h-20 rounded-lg bg-slate-100 dark:bg-slate-900" />
            ))}
          </CardContent>
        </Card>
        <div className="space-y-4">
          <div className="h-48 rounded-lg bg-slate-100 dark:bg-slate-900" />
          <div className="h-40 rounded-lg bg-slate-100 dark:bg-slate-900" />
        </div>
      </div>
    );
  }

  return (
    <div className="grid gap-4 xl:grid-cols-[1fr_300px]">
      {/* ─ Left: Subject Ratings ─────────────────────────────────────── */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between gap-3">
            <div>
              <CardTitle>Smart GPA Planner</CardTitle>
              <CardDescription className="mt-1">
                Class {selectedClass}{selectedClass >= 11 ? " (+2 / NEB)" : selectedClass === 10 ? " (SEE)" : ""} · Theory out of {theoryTotal} marks
              </CardDescription>
            </div>
            <Button type="button" variant="ghost" className="h-8 w-8 px-0 shrink-0" onClick={resetRatings} aria-label="Reset ratings">
              <RefreshCw className="h-4 w-4" />
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Target GPA picker */}
          <div className="rounded-lg border border-slate-200 dark:border-slate-800 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium">Target GPA</p>
              <button
                type="button"
                onClick={() => setShowInfo((v) => !v)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition-colors"
                aria-label="Toggle GPA info"
              >
                <Info className="h-4 w-4" />
              </button>
            </div>

            <AnimatePresence>
              {showInfo && (
                <motion.p
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="text-xs text-slate-500 dark:text-slate-400 overflow-hidden"
                >
                  Rate each subject from 1–5 stars based on how good you are. The planner assigns higher grade targets to your stronger subjects so you can realistically reach your GPA goal.
                </motion.p>
              )}
            </AnimatePresence>

            {/* Preset buttons */}
            <div className="flex flex-wrap gap-2">
              {GPA_PRESETS.map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => setTargetGpa(preset.gp)}
                  className={cn(
                    "rounded-full px-3 py-1 text-xs font-semibold transition-all ring-2 ring-transparent",
                    preset.color,
                    Math.abs(targetGpa - preset.gp) < 0.01 && "ring-slate-400 dark:ring-slate-500 scale-105",
                  )}
                >
                  {preset.label} ({preset.gp.toFixed(1)})
                </button>
              ))}
            </div>

            {/* Fine-tune slider */}
            <div className="space-y-1">
              <input
                id="target-gpa-slider"
                type="range"
                min={1.6}
                max={4.0}
                step={0.1}
                value={targetGpa}
                onChange={(e) => setTargetGpa(Number(e.target.value))}
                className="w-full accent-cyan-500 cursor-pointer"
              />
              <div className="flex justify-between text-[10px] text-slate-400 select-none">
                <span>D (1.6)</span>
                <span className="font-semibold text-slate-600 dark:text-slate-300">
                  Target: {targetGpa.toFixed(1)} GPA
                </span>
                <span>A+ (4.0)</span>
              </div>
            </div>
          </div>

          {/* Subject rating list */}
          <div className="space-y-3">
            <p className="text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">
              Rate your subjects (1 = Very Weak · 5 = Very Strong)
            </p>
            {curriculumSubjects.map((sub) => (
              <div
                key={sub.name}
                className="flex items-center justify-between gap-3 rounded-md border border-slate-200 dark:border-slate-800 px-4 py-3"
              >
                <p className="text-sm font-medium leading-tight flex-1 min-w-0 truncate" title={sub.name}>
                  {sub.name}
                </p>
                <div className="flex flex-col items-end gap-0.5 shrink-0">
                  <StarRating
                    value={ratingsMap[sub.name] ?? 3}
                    onChange={(v) => updateRating(sub.name, v)}
                  />
                  <span className={cn("text-[10px] font-medium", RATING_COLORS[ratingsMap[sub.name] ?? 3])}>
                    {RATING_LABELS[ratingsMap[sub.name] ?? 3]}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* ─ Right: Results ────────────────────────────────────────────── */}
      <div className="space-y-4">
        {/* GPA summary */}
        <Card>
          <CardHeader>
            <CardTitle>Your Plan</CardTitle>
            <CardDescription>Projected outcome if you hit these marks.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="rounded-lg bg-slate-950 p-5 text-white dark:bg-white dark:text-slate-950">
              <p className="text-xs opacity-60 uppercase tracking-wide">Projected GPA</p>
              <p className="mt-1 text-5xl font-bold tracking-tight">{achievedGpa.toFixed(2)}</p>
              <div className="mt-3 flex items-center gap-2">
                <span className="inline-flex items-center rounded-full bg-cyan-500/20 px-2.5 py-0.5 text-xs font-semibold text-cyan-400 dark:text-cyan-600">
                  {gpaDescriptor.grade} · {gpaDescriptor.desc}
                </span>
                {achievedGpa >= targetGpa - 0.01 ? (
                  <span className="text-xs text-emerald-400 dark:text-emerald-600 font-medium">✓ Goal met</span>
                ) : (
                  <span className="text-xs text-red-400 font-medium">↑ Needs adjustment</span>
                )}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 text-center">
              <div className="rounded-md bg-slate-50 dark:bg-slate-900 p-3">
                <p className="text-[11px] text-slate-500 dark:text-slate-400">Target</p>
                <p className="mt-0.5 text-xl font-bold">{targetGpa.toFixed(1)}</p>
              </div>
              <div className="rounded-md bg-slate-50 dark:bg-slate-900 p-3">
                <p className="text-[11px] text-slate-500 dark:text-slate-400">Subjects</p>
                <p className="mt-0.5 text-xl font-bold">{results.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Per-subject grade targets */}
        <div className="space-y-2">
          <p className="text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400 px-1">
            Recommended targets per subject
          </p>
          {results.map((result) => (
            <ResultCard key={result.name} result={result} />
          ))}
        </div>
      </div>
    </div>
  );
}
