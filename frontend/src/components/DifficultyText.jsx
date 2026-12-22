import { DIFFICULTY_STYLES } from "@/lib/styles";
import { cn } from "@/lib/utils";

export function DifficultyText({ difficulty, className }) {
  const textClass =
    DIFFICULTY_STYLES[difficulty]?.textClass || "text-muted-foreground";

  return (
    <span className={cn("text-sm font-medium", textClass, className)}>
      {difficulty}
    </span>
  );
}
