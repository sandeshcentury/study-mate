import { cn } from "@/lib/utils";

interface ProgressProps {
  value: number;
  className?: string;
}

export function Progress({ value, className }: ProgressProps) {
  const width = Number.isFinite(value) ? Math.min(Math.max(value, 0), 100) : 0;
  return (
    <div className={cn("h-2.5 w-full overflow-hidden rounded-full bg-[var(--surface-soft)]", className)}>
      <div
        className="h-full rounded-full bg-[var(--accent)] transition-all duration-500"
        style={{ width: `${width}%` }}
      />
    </div>
  );
}
