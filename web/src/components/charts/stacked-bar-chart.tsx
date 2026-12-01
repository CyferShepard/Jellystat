import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { axisProps, gridProps, tickNumber, type ChartRow, type Series, type ValueFormatter } from "./chart-theme";
import { ChartTooltip } from "./chart-tooltip";

/** Stacked columns (<=24px) with a 2px surface gap between segments and a rounded data-end. */
export function StackedBarChart({
  data,
  series,
  format,
  xFormat,
  tooltipLabelFormat,
  yTickFormat = tickNumber,
  totalLabel,
  height = 260,
}: {
  data: ChartRow[];
  series: Series[];
  format: ValueFormatter;
  xFormat?: (x: string | number) => string;
  tooltipLabelFormat?: (x: string | number) => string;
  yTickFormat?: (v: number) => string;
  totalLabel?: string;
  height?: number;
}) {
  return (
    <div style={{ height }} className="w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }} barCategoryGap="20%">
          <CartesianGrid {...gridProps} />
          <XAxis dataKey="x" {...axisProps} tickFormatter={xFormat} minTickGap={8} />
          <YAxis {...axisProps} width={48} tickFormatter={yTickFormat} allowDecimals={false} />
          <Tooltip
            cursor={{ fill: "var(--muted)", opacity: 0.6 }}
            content={<ChartTooltip series={series} format={format} labelFormat={tooltipLabelFormat ?? xFormat} totalLabel={totalLabel} />}
          />
          {series.map((s, i) => (
            <Bar
              key={s.key}
              dataKey={s.key}
              name={s.label}
              stackId="stack"
              fill={s.color}
              stroke="var(--card)"
              strokeWidth={series.length > 1 ? 2 : 0}
              maxBarSize={24}
              radius={i === series.length - 1 ? [4, 4, 0, 0] : 0}
              isAnimationActive={false}
            />
          ))}
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
