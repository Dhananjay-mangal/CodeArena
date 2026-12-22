import { cn } from "@/lib/utils";

const DIFFICULTY_STYLES = {
  Easy: "text-[#34d399]",
  Medium: "text-[#fbbf24]",
  Hard: "text-[#fb7185]",
};

export function DifficultyText({ difficulty, className }) {
  const color = DIFFICULTY_STYLES[difficulty] || "text-muted-foreground";

  return (
    <span className={cn("text-sm font-medium", color, className)}>
      {difficulty}
    </span>
  );
}
