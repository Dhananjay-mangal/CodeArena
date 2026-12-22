import { cn } from "@/lib/utils";

export function ProgressRing({
  solved = 0,
  total = 0,
  size = 112,
  strokeWidth = 8,
  className,
  labelClassName,
}) {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const ratio = total > 0 ? Math.min(1, Math.max(0, solved / total)) : 0;
  const dashOffset = circumference * (1 - ratio);

  return (
    <div
      className={cn("relative inline-flex items-center justify-center shrink-0", className)}
      style={{ width: size, height: size }}
      role="img"
      aria-label={`${solved} of ${total} problems solved`}
    >
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth={strokeWidth}
          className="text-border"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="#6366f1"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          className="transition-[stroke-dashoffset] duration-300 ease-out"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center leading-tight">
        <span className={cn("font-mono font-semibold text-foreground", labelClassName)}>
          {solved}
          <span className="text-muted-foreground font-normal">/{total}</span>
        </span>
      </div>
    </div>
  );
}
