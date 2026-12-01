import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { axisProps, gridProps, tickNumber, type ChartRow, type Series, type ValueFormatter } from "./chart-theme";
import { ChartTooltip } from "./chart-tooltip";

/** Overlapping (non-stacked) trend lines with a 10% area wash, crosshair + all-series tooltip. */
export function AreaTrendChart({
  data,
  series,
  format,
  xFormat,
  tooltipLabelFormat,
  yTickFormat = tickNumber,
  totalLabel,
  height = 300,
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
        <AreaChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
          <CartesianGrid {...gridProps} />
          <XAxis dataKey="x" {...axisProps} tickFormatter={xFormat} minTickGap={24} interval="preserveStartEnd" />
          <YAxis {...axisProps} width={48} tickFormatter={yTickFormat} allowDecimals={false} />
          <Tooltip
            cursor={{ stroke: "var(--muted-foreground)", strokeWidth: 1 }}
            content={<ChartTooltip series={series} format={format} labelFormat={tooltipLabelFormat ?? xFormat} totalLabel={totalLabel} />}
          />
          {series.map((s) => (
            <Area
              key={s.key}
              type="monotone"
              dataKey={s.key}
              name={s.label}
              stroke={s.color}
              strokeWidth={2}
              strokeLinejoin="round"
              strokeLinecap="round"
              fill={s.color}
              fillOpacity={0.1}
              dot={false}
              activeDot={{ r: 4, fill: s.color, stroke: "var(--card)", strokeWidth: 2 }}
              isAnimationActive={false}
            />
          ))}
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
