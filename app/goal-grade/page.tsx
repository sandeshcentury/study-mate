import { GpaPlanner } from "@/features/goal-grade/gpa-planner";

export const metadata = {
  title: "GPA Planner | StudentOS",
  description: "Set a target GPA, rate your subjects by strength, and get intelligent grade & mark targets based on Nepal's NEB/CDC curriculum.",
};

export default function GoalGradePage() {
  return <GpaPlanner />;
}
