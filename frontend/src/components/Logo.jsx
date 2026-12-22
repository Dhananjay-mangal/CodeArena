import { Swords } from "lucide-react";
import { cn } from "@/lib/utils";

export function Logo({ className, iconClassName, textClassName }) {
  return (
    <span className={cn("inline-flex items-center gap-2 select-none", className)}>
      <Swords
        className={cn("size-5 shrink-0 text-[#6366f1]", iconClassName)}
        aria-hidden="true"
      />
      <span className={cn("text-lg tracking-tight", textClassName)}>
        <span className="font-normal text-foreground">Code</span>
        <span className="font-bold text-[#6366f1]">Arena</span>
      </span>
    </span>
  );
}
