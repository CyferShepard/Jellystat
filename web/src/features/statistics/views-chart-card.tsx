import { useTranslation } from "react-i18next";
import type { UseQueryResult } from "@tanstack/react-query";
import type { ViewsResponse } from "@/api/statistics";
import { ChartCard } from "@/components/charts/chart-card";
import { ChartLegend } from "@/components/charts/chart-legend";
import { ChartTable } from "@/components/charts/chart-table";
import { AreaTrendChart } from "@/components/charts/area-trend-chart";
import { StackedBarChart } from "@/components/charts/stacked-bar-chart";
import { formatDuration, formatNumber } from "@/lib/format";
import { toRows, type LibraryMapping, type Metric } from "./transform";

export const metricFormat = (metric: Metric) =>
  metric === "count" ? (v: number) => formatNumber(v) : (v: number) => formatDuration(v * 60);

/** Y ticks for minutes: "45m", "3h", "2d". */
export function minutesTick(v: number) {
  if (v < 60) return `${v}m`;
  if (v < 60 * 48) return `${Math.round(v / 60)}h`;
  return `${Math.round(v / 1440)}d`;
}

/** One per-library chart (daily trend, weekday or hour) for a views endpoint. */
export function ViewsChartCard({
  title,
  description,
  query,
  mapping,
  metric,
  kind,
  xLabel,
  xFormat,
  xFormatLong,
  height,
  className,
}: {
  title: string;
  description?: string;
  query: UseQueryResult<ViewsResponse>;
  mapping: LibraryMapping | undefined;
  metric: Metric;
  kind: "area" | "bar";
  xLabel: string;
  xFormat?: (x: string | number) => string;
  xFormatLong?: (x: string | number) => string;
  height?: number;
  className?: string;
}) {
  const { t } = useTranslation();
  const format = metricFormat(metric);
  const built = query.data && mapping ? toRows(query.data, mapping, metric) : undefined;
  const empty = !!built && (built.rows.length === 0 || built.series.length === 0);
  const Chart = kind === "area" ? AreaTrendChart : StackedBarChart;
  const totalLabel = t("TOTAL");

  return (
    <ChartCard
      title={title}
      description={description}
      className={className}
      height={height}
      loading={query.isPending || (!!query.data && !mapping)}
      fetching={query.isFetching && !query.isPending}
      error={query.error}
      onRetry={() => query.refetch()}
      empty={empty}
      legend={built && <ChartLegend series={built.series} shape={kind === "area" ? "line" : "rect"} />}
      table={
        built && (
          <ChartTable
            data={built.rows}
            series={built.series}
            format={format}
            xLabel={xLabel}
            xFormat={xFormatLong ?? xFormat}
            totalLabel={totalLabel}
            maxHeight={height}
          />
        )
      }
    >
      {built && (
        <Chart
          data={built.rows}
          series={built.series}
          format={format}
          xFormat={xFormat}
          yTickFormat={metric === "duration" ? minutesTick : undefined}
          totalLabel={totalLabel}
          height={height}
          tooltipLabelFormat={xFormatLong}
        />
      )}
    </ChartCard>
  );
}
