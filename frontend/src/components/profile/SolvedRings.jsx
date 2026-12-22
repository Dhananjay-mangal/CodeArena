import { useMemo } from "react";
import { CheckCircle2, FileCode2, Percent } from "lucide-react";
import { ProgressRing } from "@/components/ProgressRing";

const DIFFICULTIES = [
  { key: "Easy", label: "Easy", color: "#34d399" },
  { key: "Medium", label: "Medium", color: "#fbbf24" },
  { key: "Hard", label: "Hard", color: "#fb7185" },
];

export function SolvedRings({ history = [], allProblems = [] }) {
  const { solvedTotal, problemTotal, counts, totalSubs, acceptedSubs, rate } =
    useMemo(() => {
      const solvedIds = new Set();
      const solvedByDiff = {
        Easy: new Set(),
        Medium: new Set(),
        Hard: new Set(),
      };

      let acceptedCount = 0;

      for (const sub of history) {
        if (sub?.state === "Accepted") {
          acceptedCount += 1;
          const pid = sub?.problemId?._id;
          const diff = sub?.problemId?.difficulty;
          if (pid) {
            solvedIds.add(pid);
            if (diff && solvedByDiff[diff]) {
              solvedByDiff[diff].add(pid);
            }
          }
        }
      }

      const totals = { Easy: 0, Medium: 0, Hard: 0 };
      for (const prob of allProblems) {
        if (prob?.difficulty && totals[prob.difficulty] !== undefined) {
          totals[prob.difficulty] += 1;
        }
      }

      const difficultyCounts = {
        Easy: { solved: solvedByDiff.Easy.size, total: totals.Easy },
        Medium: { solved: solvedByDiff.Medium.size, total: totals.Medium },
        Hard: { solved: solvedByDiff.Hard.size, total: totals.Hard },
      };

      const totalCount = allProblems.length;
      const subsCount = history.length;
      const acceptanceRate = subsCount
        ? `${((acceptedCount / subsCount) * 100).toFixed(1)}%`
        : "0.0%";

      return {
        solvedTotal: solvedIds.size,
        problemTotal: totalCount,
        counts: difficultyCounts,
        totalSubs: subsCount,
        acceptedSubs: acceptedCount,
        rate: acceptanceRate,
      };
    }, [history, allProblems]);

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
      {/* Solved Problems Card */}
      <div className="rounded-xl border border-border bg-card p-5 space-y-4">
        <h2 className="text-sm font-semibold text-foreground">
          Solved problems
        </h2>

        <div className="flex flex-col items-center sm:flex-row sm:items-center gap-5">
          <div className="flex flex-col items-center shrink-0">
            <ProgressRing
              solved={solvedTotal}
              total={problemTotal}
              size={104}
              strokeWidth={8}
              labelClassName="text-base"
            />
            <span className="mt-1.5 text-[11px] text-muted-foreground">
              Solved
            </span>
          </div>

          <div className="w-full flex-1 space-y-2.5">
            {DIFFICULTIES.map(({ key, label, color }) => {
              const { solved, total } = counts[key];
              const pct = total > 0 ? Math.min(100, Math.round((solved / total) * 100)) : 0;
              return (
                <div key={key} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span style={{ color }} className="font-medium">
                      {label}
                    </span>
                    <span className="font-mono text-muted-foreground">
                      {solved} / {total}
                    </span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-elevated">
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{
                        width: `${pct}%`,
                        backgroundColor: color,
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Submission Stats Card */}
      <div className="rounded-xl border border-border bg-card p-5 flex flex-col justify-between space-y-4">
        <h2 className="text-sm font-semibold text-foreground">
          Submission stats
        </h2>

        <div className="grid grid-cols-3 gap-3">
          <div className="rounded-lg border border-border bg-elevated/60 p-3">
            <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
              <FileCode2 className="size-3.5 shrink-0" aria-hidden="true" />
              <span>Total</span>
            </div>
            <p className="mt-1.5 font-mono text-lg font-semibold text-foreground">
              {totalSubs}
            </p>
          </div>

          <div className="rounded-lg border border-border bg-elevated/60 p-3">
            <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
              <CheckCircle2
                className="size-3.5 shrink-0 text-[#34d399]"
                aria-hidden="true"
              />
              <span>Accepted</span>
            </div>
            <p className="mt-1.5 font-mono text-lg font-semibold text-foreground">
              {acceptedSubs}
            </p>
          </div>

          <div className="rounded-lg border border-border bg-elevated/60 p-3">
            <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
              <Percent className="size-3.5 shrink-0 text-[#6366f1]" aria-hidden="true" />
              <span>Rate</span>
            </div>
            <p className="mt-1.5 font-mono text-lg font-semibold text-foreground">
              {rate}
            </p>
          </div>
        </div>

        <p className="text-xs text-muted-foreground">
          {acceptedSubs > 0
            ? `${acceptedSubs} accepted out of ${totalSubs} submissions.`
            : "No accepted submissions yet."}
        </p>
      </div>
    </div>
  );
}
