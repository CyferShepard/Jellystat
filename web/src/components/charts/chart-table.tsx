import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import type { ChartRow, Series, ValueFormatter } from "./chart-theme";

/** Accessible table twin of a chart. */
export function ChartTable({
  data,
  series,
  format,
  xLabel,
  xFormat,
  totalLabel,
  maxHeight = 320,
}: {
  data: ChartRow[];
  series: Series[];
  format: ValueFormatter;
  xLabel: string;
  xFormat?: (x: string | number) => string;
  totalLabel?: string;
  maxHeight?: number;
}) {
  return (
    <div className="overflow-auto rounded-md border scrollbar-thin" style={{ maxHeight }}>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>{xLabel}</TableHead>
            {series.map((s) => (
              <TableHead key={s.key} className="text-right">
                {s.label}
              </TableHead>
            ))}
            {totalLabel && series.length > 1 && <TableHead className="text-right">{totalLabel}</TableHead>}
          </TableRow>
        </TableHeader>
        <TableBody>
          {data.map((row) => {
            const total = series.reduce((a, s) => a + Number(row[s.key] ?? 0), 0);
            return (
              <TableRow key={String(row.x)}>
                <TableCell className="whitespace-nowrap">{xFormat ? xFormat(row.x) : row.x}</TableCell>
                {series.map((s) => (
                  <TableCell key={s.key} className="text-right tabular">
                    {format(Number(row[s.key] ?? 0))}
                  </TableCell>
                ))}
                {totalLabel && series.length > 1 && <TableCell className="text-right font-medium tabular">{format(total)}</TableCell>}
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}
