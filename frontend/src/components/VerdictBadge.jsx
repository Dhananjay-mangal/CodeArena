import { cn } from "@/lib/utils";

const VERDICT_STYLES = {
  Accepted:
    "border-emerald-500/30 bg-emerald-500/10 text-emerald-500 dark:text-emerald-400",
  "Wrong Answer":
    "border-rose-500/30 bg-rose-500/10 text-rose-600 dark:text-rose-400",
  "Time Limit Exceeded":
    "border-orange-500/30 bg-orange-500/10 text-orange-600 dark:text-orange-400",
  "Memory Limit Exceeded":
    "border-orange-500/30 bg-orange-500/10 text-orange-600 dark:text-orange-400",
  "Compilation Error":
    "border-yellow-500/30 bg-yellow-500/10 text-yellow-600 dark:text-yellow-400",
  "Runtime/Compilation error":
    "border-rose-500/30 bg-rose-500/10 text-rose-600 dark:text-rose-400",
  "System Error":
    "border-zinc-500/30 bg-zinc-500/10 text-zinc-600 dark:text-zinc-400",
};

export function VerdictBadge({ verdict, className }) {
  const label = verdict || "System Error";
  const style =
    VERDICT_STYLES[label] ||
    "border-zinc-500/30 bg-zinc-500/10 text-zinc-600 dark:text-zinc-400";

  return (
    <span
      className={cn(
        "inline-flex items-center rounded-md border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap",
        style,
        className
      )}
    >
      {label}
    </span>
  );
}
