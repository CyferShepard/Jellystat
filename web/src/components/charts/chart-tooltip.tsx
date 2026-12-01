import type { Series, ValueFormatter } from "./chart-theme";

interface Payload {
  dataKey?: string | number;
  value?: number | string;
}

/** Themed tooltip readout for Recharts `content`: value strong, series name secondary, line keys. */
export function ChartTooltip({
  active,
  payload,
  label,
  series,
  format,
  labelFormat,
  totalLabel,
}: {
  active?: boolean;
  payload?: Payload[];
  label?: string | number;
  series: Series[];
  format: ValueFormatter;
  labelFormat?: (x: string | number) => string;
  totalLabel?: string;
}) {
  if (!active || !payload?.length) return null;
  const byKey = new Map(payload.map((p) => [String(p.dataKey), Number(p.value ?? 0)]));
  const rows = series.filter((s) => byKey.has(s.key));
  const total = rows.reduce((acc, s) => acc + (byKey.get(s.key) ?? 0), 0);
  return (
    <div className="min-w-44 rounded-lg border bg-popover px-3 py-2 text-xs text-popover-foreground shadow-lg">
      <div className="mb-1.5 font-medium text-muted-foreground">{labelFormat && label !== undefined ? labelFormat(label) : label}</div>
      <div className="flex flex-col gap-1">
        {[...rows].reverse().map((s) => (
          <div key={s.key} className="flex items-center gap-2">
            <span aria-hidden className="h-0.5 w-3 shrink-0 rounded-full" style={{ background: s.color }} />
            <span className="min-w-0 flex-1 truncate text-muted-foreground">{s.label}</span>
            <span className="tabular font-semibold">{format(byKey.get(s.key) ?? 0)}</span>
          </div>
        ))}
        {totalLabel && rows.length > 1 && (
          <div className="mt-1 flex items-center gap-2 border-t pt-1.5">
            <span className="flex-1 text-muted-foreground">{totalLabel}</span>
            <span className="tabular font-semibold">{format(total)}</span>
          </div>
        )}
      </div>
    </div>
  );
}
