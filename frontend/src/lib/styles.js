export const DIFFICULTY_STYLES = {
  Easy: {
    textClass: "text-[#34d399]",
    color: "#34d399",
  },
  Medium: {
    textClass: "text-[#fbbf24]",
    color: "#fbbf24",
  },
  Hard: {
    textClass: "text-[#fb7185]",
    color: "#fb7185",
  },
};

export const DIFFICULTY_LEVELS = ["Easy", "Medium", "Hard"];

export const VERDICT_STYLES = {
  Accepted: {
    badgeClass:
      "border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
    textClass: "text-emerald-600 dark:text-emerald-400",
    dotClass: "bg-emerald-500",
    kind: "success",
  },
  "Wrong Answer": {
    badgeClass:
      "border-rose-500/30 bg-rose-500/10 text-rose-600 dark:text-rose-400",
    textClass: "text-rose-600 dark:text-rose-400",
    dotClass: "bg-rose-500",
    kind: "error",
  },
  "Time Limit Exceeded": {
    badgeClass:
      "border-orange-500/30 bg-orange-500/10 text-orange-600 dark:text-orange-400",
    textClass: "text-orange-600 dark:text-orange-400",
    dotClass: "bg-orange-500",
    kind: "warning",
  },
  "Memory Limit Exceeded": {
    badgeClass:
      "border-orange-500/30 bg-orange-500/10 text-orange-600 dark:text-orange-400",
    textClass: "text-orange-600 dark:text-orange-400",
    dotClass: "bg-orange-500",
    kind: "warning",
  },
  "Compilation Error": {
    badgeClass:
      "border-yellow-500/30 bg-yellow-500/10 text-yellow-600 dark:text-yellow-400",
    textClass: "text-yellow-600 dark:text-yellow-400",
    dotClass: "bg-yellow-500",
    kind: "warning",
  },
  "Runtime/Compilation error": {
    badgeClass:
      "border-rose-500/30 bg-rose-500/10 text-rose-600 dark:text-rose-400",
    textClass: "text-rose-600 dark:text-rose-400",
    dotClass: "bg-rose-500",
    kind: "error",
  },
  "System Error": {
    badgeClass:
      "border-zinc-500/30 bg-zinc-500/10 text-zinc-600 dark:text-zinc-400",
    textClass: "text-zinc-600 dark:text-zinc-400",
    dotClass: "bg-zinc-500",
    kind: "warning",
  },
};

export function getVerdictStyle(verdict) {
  return VERDICT_STYLES[verdict] || VERDICT_STYLES["System Error"];
}
