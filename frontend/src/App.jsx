import { Logo } from "@/components/Logo";
import { VerdictBadge } from "@/components/VerdictBadge";
import { DifficultyText } from "@/components/DifficultyText";

const VERDICTS = [
  "Accepted",
  "Wrong Answer",
  "Time Limit Exceeded",
  "Memory Limit Exceeded",
  "Compilation Error",
  "Runtime/Compilation error",
  "System Error",
];

const DIFFICULTIES = ["Easy", "Medium", "Hard"];

export default function App() {
  return (
    <main className="min-h-screen bg-background text-foreground flex items-center justify-center p-6">
      <div className="w-full max-w-xl rounded-xl border border-border bg-card p-8 flex flex-col items-center gap-8 text-center">
        <Logo className="justify-center" iconClassName="size-7" textClassName="text-2xl" />

        <div className="w-full space-y-3">
          <h2 className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
            Verdicts
          </h2>
          <div className="flex flex-wrap items-center justify-center gap-2">
            {VERDICTS.map((verdict) => (
              <VerdictBadge key={verdict} verdict={verdict} />
            ))}
          </div>
        </div>

        <div className="w-full space-y-3">
          <h2 className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
            Difficulties
          </h2>
          <div className="flex items-center justify-center gap-6">
            {DIFFICULTIES.map((difficulty) => (
              <DifficultyText key={difficulty} difficulty={difficulty} />
            ))}
          </div>
        </div>
      </div>
    </main>
  );
}
