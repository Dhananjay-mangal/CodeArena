import { getVerdictStyle } from "@/lib/styles";
import { cn } from "@/lib/utils";

export function VerdictBadge({ verdict, className }) {
  const label = verdict || "System Error";
  const { badgeClass } = getVerdictStyle(label);

  return (
    <span
      className={cn(
        "inline-flex items-center rounded-md border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap",
        badgeClass,
        className
      )}
    >
      {label}
    </span>
  );
}
