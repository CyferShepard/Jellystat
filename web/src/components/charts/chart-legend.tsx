import { cn } from "@/lib/utils";
import type { Series } from "./chart-theme";

/** Legend for >= 2 series. Swatch mirrors the mark (rect for bars/areas, line for lines). */
export function ChartLegend({ series, shape = "rect", className }: { series: Series[]; shape?: "rect" | "line"; className?: string }) {
  if (series.length < 2) return null;
  return (
    <ul className={cn("flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-muted-foreground", className)}>
      {series.map((s) => (
        <li key={s.key} className="flex min-w-0 items-center gap-1.5">
          <span
            aria-hidden
            className={cn("shrink-0", shape === "rect" ? "size-2.5 rounded-[3px]" : "h-0.5 w-3 rounded-full")}
            style={{ background: s.color }}
          />
          <span className="truncate">{s.label}</span>
        </li>
      ))}
    </ul>
  );
}
