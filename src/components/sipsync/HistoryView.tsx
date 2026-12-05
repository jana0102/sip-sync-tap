import { useMemo } from "react";
import { Droplets, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { HydrationChart } from "./HydrationChart";
import {
  formatAmount,
  startOfDay,
  totalForDay,
  type LogEntry,
  type Unit,
} from "@/lib/sipsync-store";

export type HistoryRange = "day" | "week" | "month";

interface HistoryViewProps {
  logs: LogEntry[];
  goalMl: number;
  unit: Unit;
  range: HistoryRange;
  onRangeChange: (range: HistoryRange) => void;
  onRemove: (id: string) => void;
}

function dayLabel(ts: number): string {
  const today = startOfDay(Date.now());
  const yesterday = today - 86400000;
  if (ts === today) return "Today";
  if (ts === yesterday) return "Yesterday";
  return new Date(ts).toLocaleDateString(undefined, {
    weekday: "long",
    month: "short",
    day: "numeric",
  });
}

export function HistoryView({
  logs,
  goalMl,
  unit,
  range,
  onRangeChange,
  onRemove,
}: HistoryViewProps) {
  const grouped = useMemo(() => {
    const groups = new Map<number, LogEntry[]>();
    for (const log of logs) {
      const day = startOfDay(log.ts);
      const items = groups.get(day) ?? [];
      items.push(log);
      groups.set(day, items);
    }
    return Array.from(groups.entries()).sort((a, b) => b[0] - a[0]);
  }, [logs]);

  const today = startOfDay(Date.now());
  const days = range === "day" ? 1 : range === "week" ? 7 : 30;
  const rangeTotal = Array.from({ length: days }, (_, index) =>
    totalForDay(logs, today - index * 86400000),
  ).reduce((sum, amount) => sum + amount, 0);

  return (
    <div className="app-screen history-screen">
      <section className="history-summary" aria-label="Hydration summary">
        <div className="range-toggle" role="group" aria-label="Chart range">
          {(["day", "week", "month"] as HistoryRange[]).map((item) => (
            <Button
              variant="app"
              key={item}
              type="button"
              aria-pressed={range === item}
              className={range === item ? "range-active" : ""}
              onClick={() => onRangeChange(item)}
            >
              {item === "day" ? "Day" : item === "week" ? "Week" : "Month"}
            </Button>
          ))}
        </div>
        <div className="history-total">
          <strong>{formatAmount(rangeTotal, unit)}</strong>
          <span>{range === "day" ? "today" : `in the last ${days} days`}</span>
        </div>
        <HydrationChart logs={logs} goalMl={goalMl} range={range} />
      </section>

      <section className="history-log" aria-label="Logged drinks">
        <div className="section-heading">
          <h2>Your sips</h2>
          <span>
            {logs.length} {logs.length === 1 ? "entry" : "entries"}
          </span>
        </div>
        {grouped.length === 0 ? (
          <div className="empty-state">
            <span className="empty-icon">
              <Droplets />
            </span>
            <h3>No sips yet</h3>
            <p>Your logged drinks will appear here.</p>
          </div>
        ) : (
          grouped.map(([day, items]) => {
            const total = items.reduce((sum, log) => sum + log.amountMl, 0);
            return (
              <div className="history-day" key={day}>
                <div className="history-day-heading">
                  <h3>{dayLabel(day)}</h3>
                  <span>{formatAmount(total, unit)}</span>
                </div>
                <div className="app-list">
                  {items.map((log) => (
                    <div className="log-row" key={log.id}>
                      <span className="log-icon">
                        <Droplets />
                      </span>
                      <div className="log-copy">
                        <strong>{formatAmount(log.amountMl, unit)}</strong>
                        <span>
                          {log.source} ·{" "}
                          {new Date(log.ts).toLocaleTimeString([], {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </span>
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="row-action"
                        title="Remove entry"
                        aria-label={`Remove ${formatAmount(log.amountMl, unit)} entry`}
                        onClick={() => onRemove(log.id)}
                      >
                        <Trash2 />
                      </Button>
                    </div>
                  ))}
                </div>
              </div>
            );
          })
        )}
      </section>
    </div>
  );
}
