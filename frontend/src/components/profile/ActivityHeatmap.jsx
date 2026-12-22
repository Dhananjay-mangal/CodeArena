import { useMemo, useState } from "react";
import { cn } from "@/lib/utils";

function toDateKey(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function getIntensityLevel(count) {
  if (count <= 0) return 0;
  if (count === 1) return 1;
  if (count <= 3) return 2;
  if (count <= 5) return 3;
  return 4;
}

const LEVEL_CLASSES = [
  "bg-border",
  "bg-[#6366f1]/30",
  "bg-[#6366f1]/55",
  "bg-[#6366f1]/80",
  "bg-[#6366f1]",
];

const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

export function ActivityHeatmap({ history = [] }) {
  const [hovered, setHovered] = useState(null);
  const [todayMs] = useState(() => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    return d.getTime();
  });

  const { weeks, monthLabels, totalInYear } = useMemo(() => {
    const countsByDay = new Map();

    for (const sub of history) {
      if (!sub?.createdAt) continue;
      const d = new Date(sub.createdAt);
      if (Number.isNaN(d.getTime())) continue;
      const key = toDateKey(d);
      countsByDay.set(key, (countsByDay.get(key) || 0) + 1);
    }

    const today = new Date(todayMs);

    // 53 columns x 7 rows, ending at the Saturday of the current week
    const endOfGrid = new Date(today);
    endOfGrid.setDate(endOfGrid.getDate() + (6 - endOfGrid.getDay()));

    const startOfGrid = new Date(endOfGrid);
    startOfGrid.setDate(startOfGrid.getDate() - (53 * 7 - 1));

    const cols = [];
    const labels = [];
    let lastMonth = -1;
    let yearTotal = 0;

    for (let col = 0; col < 53; col++) {
      const days = [];
      let monthForCol = "";

      for (let row = 0; row < 7; row++) {
        const cellDate = new Date(startOfGrid);
        cellDate.setDate(startOfGrid.getDate() + col * 7 + row);
        const key = toDateKey(cellDate);
        const isFuture = cellDate > today;
        const count = isFuture ? 0 : countsByDay.get(key) || 0;

        if (!isFuture) {
          yearTotal += count;
        }

        if (row === 0) {
          const m = cellDate.getMonth();
          if (m !== lastMonth) {
            monthForCol = MONTHS[m];
            lastMonth = m;
          }
        }

        days.push({
          key,
          count,
          level: isFuture ? -1 : getIntensityLevel(count),
          isFuture,
          formattedDate: cellDate.toLocaleDateString(undefined, {
            month: "short",
            day: "numeric",
            year: "numeric",
          }),
        });
      }

      cols.push(days);
      labels.push(monthForCol);
    }

    return { weeks: cols, monthLabels: labels, totalInYear: yearTotal };
  }, [history, todayMs]);

  return (
    <div className="rounded-xl border border-border bg-card p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-sm font-semibold text-foreground">
          {totalInYear} {totalInYear === 1 ? "submission" : "submissions"} in the
          past year
        </h2>

        <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
          <span>Less</span>
          {LEVEL_CLASSES.map((cls, idx) => (
            <span
              key={idx}
              className={cn("size-2.5 rounded-[2px]", cls)}
              aria-hidden="true"
            />
          ))}
          <span>More</span>
        </div>
      </div>

      <div className="relative overflow-x-auto pb-1">
        <div className="inline-block min-w-max">
          {/* Month labels row */}
          <div className="flex gap-1 mb-1.5">
            {monthLabels.map((label, idx) => (
              <span
                key={idx}
                className="w-2.5 shrink-0 text-[10px] leading-none text-muted-foreground whitespace-nowrap"
              >
                {label}
              </span>
            ))}
          </div>

          {/* 7 rows x 53 columns */}
          <div className="flex gap-1" role="grid" aria-label="Submission activity heatmap">
            {weeks.map((week, colIdx) => (
              <div key={colIdx} className="flex flex-col gap-1" role="row">
                {week.map((day) => {
                  const tooltipText = `${day.count} ${
                    day.count === 1 ? "submission" : "submissions"
                  } on ${day.formattedDate}`;

                  if (day.isFuture) {
                    return (
                      <div
                        key={day.key}
                        className="size-2.5 rounded-[2px] bg-transparent"
                        aria-hidden="true"
                      />
                    );
                  }

                  return (
                    <button
                      key={day.key}
                      type="button"
                      onMouseEnter={() => setHovered({ ...day, tooltipText })}
                      onMouseLeave={() => setHovered(null)}
                      onFocus={() => setHovered({ ...day, tooltipText })}
                      onBlur={() => setHovered(null)}
                      title={tooltipText}
                      aria-label={tooltipText}
                      className={cn(
                        "size-2.5 rounded-[2px] transition-transform hover:scale-125 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring",
                        LEVEL_CLASSES[day.level]
                      )}
                    />
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="h-4 text-xs text-muted-foreground">
        {hovered ? hovered.tooltipText : "Hover a square to inspect daily submissions."}
      </div>
    </div>
  );
}
