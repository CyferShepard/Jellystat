import { Tooltip } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

export interface Segment {
  key: string;
  label: string;
  value: number;
  color: string;
}

/** Part-to-whole figure (<= 6 parts): tall segmented bar + legend list with value & share. */
export function SegmentedBar({
  segments,
  format = (v) => new Intl.NumberFormat().format(v),
  className,
}: {
  segments: Segment[];
  format?: (v: number) => string;
  className?: string;
}) {
  const total = segments.reduce((a, s) => a + s.value, 0);
  const pct = (v: number) => (total ? (v / total) * 100 : 0);
  const visible = segments.filter((s) => s.value > 0);
  return (
    <div className={cn("flex flex-col gap-4", className)}>
      <div className="flex h-7 w-full gap-0.5" role="img" aria-label={segments.map((s) => `${s.label}: ${format(s.value)}`).join(", ")}>
        {visible.map((s) => {
          const p = pct(s.value);
          return (
            <Tooltip key={s.key} content={`${s.label}: ${format(s.value)} (${p.toFixed(1)}%)`}>
              <div
                tabIndex={0}
                className="flex h-full min-w-1 items-center overflow-hidden rounded-[4px] px-2 text-[11px] font-semibold text-white outline-none transition-opacity hover:opacity-85 focus-visible:ring-2 focus-visible:ring-ring"
                style={{ width: `${p}%`, background: s.color }}
              >
                {p >= 12 && <span className="whitespace-nowrap">{Math.round(p)}%</span>}
              </div>
            </Tooltip>
          );
        })}
      </div>
      <ul className="flex flex-col gap-2 text-sm">
        {segments.map((s) => (
          <li key={s.key} className="flex items-center gap-2">
            <span aria-hidden className="size-2.5 shrink-0 rounded-[3px]" style={{ background: s.color }} />
            <span className="min-w-0 flex-1 truncate">{s.label}</span>
            <span className="tabular font-medium">{format(s.value)}</span>
            <span className="w-12 text-right text-xs tabular text-muted-foreground">{pct(s.value).toFixed(1)}%</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
