import { Code2, Gauge, TrendingUp } from "lucide-react";
import { Logo } from "@/components/Logo";

const FEATURES = [
  {
    icon: Code2,
    text: "Run C, C++, Java, Python and JavaScript",
  },
  {
    icon: Gauge,
    text: "Instant verdicts with time and memory",
  },
  {
    icon: TrendingUp,
    text: "Climb from Easy to Hard",
  },
];

export function AuthBrandPanel() {
  return (
    <aside className="dark hidden lg:flex lg:flex-col lg:justify-between min-h-screen bg-gradient-to-br from-[#0f0f12] via-[#131326] to-[#1e1b4b] border-r border-border p-12 text-foreground">
      <div>
        <Logo iconClassName="size-8" textClassName="text-3xl" />
        <p className="mt-4 text-lg font-medium text-muted-foreground">
          Code. Compete. Conquer.
        </p>
      </div>

      <div className="space-y-5">
        {FEATURES.map(({ icon: Icon, text }) => (
          <div key={text} className="flex items-center gap-3.5">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-[#6366f1]/30 bg-[#6366f1]/10 text-[#818cf8]">
              <Icon className="size-5" aria-hidden="true" />
            </div>
            <p className="text-sm font-medium text-foreground/90">{text}</p>
          </div>
        ))}
      </div>

      <p className="text-xs text-muted-foreground">
        Built for focused practice and fair, isolated judging.
      </p>
    </aside>
  );
}
