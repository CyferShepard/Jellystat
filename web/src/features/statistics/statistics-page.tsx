import { useMemo } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { CalendarDays, Clock, PlayCircle, Timer } from "lucide-react";
import { statisticsApi } from "@/api/statistics";
import { PageHeader } from "@/components/layout/page-header";
import { PeriodSelect } from "@/components/period-select";
import { KpiCard } from "@/components/stat-card";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { usePref } from "@/lib/prefs";
import { formatDuration, formatNumber } from "@/lib/format";
import { MediaTypeCard, PlayMethodCard } from "./breakdown-cards";
import { ViewsChartCard } from "./views-chart-card";
import { buildLibraryMapping, dateLabel, hourLabel, peakRow, sumRows, toRows, weekdayLabel, type Metric } from "./transform";

const REFRESH = 300_000;

export default function StatisticsPage() {
  const { t, i18n } = useTranslation();
  const [storedDays, setDays] = usePref<number>("PREF_STATISTICS_STAT_DAYS", 30);
  const days = Number(storedDays) >= 1 ? Number(storedDays) : 30;
  const [metric, setMetric] = usePref<Metric>("PREF_STATISTICS_VIEW", "count");
  const [twelveHour] = usePref<boolean>("12hr", false);
  const locale = i18n.language || "en-GB";

  const opts = { placeholderData: keepPreviousData, refetchInterval: REFRESH } as const;
  const daily = useQuery({ queryKey: ["stats", "viewsOverTime", days], queryFn: () => statisticsApi.viewsOverTime(days), ...opts });
  const weekday = useQuery({ queryKey: ["stats", "viewsByDays", days], queryFn: () => statisticsApi.viewsByDays(days), ...opts });
  const hourly = useQuery({ queryKey: ["stats", "viewsByHour", days], queryFn: () => statisticsApi.viewsByHour(days), ...opts });

  // One library->color mapping shared by every chart so a library keeps its color everywhere.
  const mappingSource = daily.data ?? weekday.data ?? hourly.data;
  const otherLabel = t("WS.OTHER");
  const mapping = useMemo(() => (mappingSource ? buildLibraryMapping(mappingSource, otherLabel) : undefined), [mappingSource, otherLabel]);

  const kpis = useMemo(() => {
    if (!mapping) return undefined;
    const d = daily.data ? toRows(daily.data, mapping, "count") : undefined;
    const dur = daily.data ? toRows(daily.data, mapping, "duration") : undefined;
    const w = weekday.data ? toRows(weekday.data, mapping, metric) : undefined;
    const h = hourly.data ? toRows(hourly.data, mapping, metric) : undefined;
    const plays = d ? sumRows(d.rows, d.series) : undefined;
    return {
      plays,
      minutes: dur ? sumRows(dur.rows, dur.series) : undefined,
      busiestDay: w ? peakRow(w.rows, w.series)?.x : undefined,
      peakHour: h ? peakRow(h.rows, h.series)?.x : undefined,
    };
  }, [mapping, daily.data, weekday.data, hourly.data, metric]);

  const isCount = metric === "count";
  const periodLabel = days === 1 ? t("GLOBAL_STATS.LAST_24_HRS") : t("WS.LAST_N_DAYS", { count: days });

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        className="mb-0"
        title={t("STAT_PAGE.STATISTICS")}
        description={t("WS.STATISTICS_DESCRIPTION")}
        actions={
          <>
            <Tabs value={metric} onValueChange={(v) => setMetric(v as Metric)}>
              <TabsList>
                <TabsTrigger value="count">
                  <PlayCircle />
                  {t("STAT_PAGE.COUNT_VIEW")}
                </TabsTrigger>
                <TabsTrigger value="duration">
                  <Timer />
                  {t("STAT_PAGE.DURATION_VIEW")}
                </TabsTrigger>
              </TabsList>
            </Tabs>
            <PeriodSelect value={days} onChange={setDays} />
          </>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Kpi
          label={t("TOTAL_PLAYS")}
          icon={PlayCircle}
          value={kpis?.plays !== undefined ? formatNumber(kpis.plays) : undefined}
          hint={kpis?.plays !== undefined ? t("WS.STATS_PER_DAY_AVG", { value: formatNumber(Math.round((kpis.plays / days) * 10) / 10) }) : undefined}
        />
        <Kpi
          label={t("WATCH_TIME")}
          icon={Timer}
          value={kpis?.minutes !== undefined ? formatDuration(kpis.minutes * 60) : undefined}
          hint={kpis?.minutes !== undefined ? t("WS.STATS_PER_DAY_AVG", { value: formatDuration((kpis.minutes * 60) / days) }) : undefined}
        />
        <Kpi
          label={t("WS.STATS_BUSIEST_DAY")}
          icon={CalendarDays}
          value={kpis ? (kpis.busiestDay !== undefined ? weekdayLabel(kpis.busiestDay, locale, "long") : "—") : undefined}
          hint={isCount ? t("WS.STATS_BY_PLAYS") : t("WS.STATS_BY_DURATION")}
        />
        <Kpi
          label={t("WS.STATS_PEAK_HOUR")}
          icon={Clock}
          value={kpis ? (kpis.peakHour !== undefined ? hourLabel(kpis.peakHour, twelveHour) : "—") : undefined}
          hint={isCount ? t("WS.STATS_BY_PLAYS") : t("WS.STATS_BY_DURATION")}
        />
      </div>

      <ViewsChartCard
        title={t(isCount ? "STAT_PAGE.DAILY_PLAY_PER_LIBRARY" : "STAT_PAGE.DAILY_DURATION_PER_LIBRARY")}
        description={periodLabel}
        query={daily}
        mapping={mapping}
        metric={metric}
        kind="area"
        xLabel={t("DATE")}
        xFormat={(x) => dateLabel(x, locale)}
        xFormatLong={(x) => dateLabel(x, locale, true)}
        height={320}
      />

      <div className="grid gap-4 lg:grid-cols-2">
        <ViewsChartCard
          title={`${t(isCount ? "STAT_PAGE.PLAY_COUNT_BY" : "STAT_PAGE.PLAY_DURATION_BY")} ${t("UNITS.DAY")}`}
          description={periodLabel}
          query={weekday}
          mapping={mapping}
          metric={metric}
          kind="bar"
          xLabel={t("UNITS.DAY")}
          xFormat={(x) => weekdayLabel(x, locale)}
          xFormatLong={(x) => weekdayLabel(x, locale, "long")}
          height={260}
        />
        <ViewsChartCard
          title={`${t(isCount ? "STAT_PAGE.PLAY_COUNT_BY" : "STAT_PAGE.PLAY_DURATION_BY")} ${t("UNITS.HOUR")}`}
          description={periodLabel}
          query={hourly}
          mapping={mapping}
          metric={metric}
          kind="bar"
          xLabel={t("UNITS.HOUR")}
          xFormat={(x) => hourLabel(x, twelveHour)}
          height={260}
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <PlayMethodCard days={days} />
        <MediaTypeCard days={days} />
      </div>
    </div>
  );
}

function Kpi({ value, ...rest }: { label: string; icon: typeof Clock; value: string | undefined; hint?: string }) {
  return <KpiCard {...rest} value={value ?? <Skeleton className="h-8 w-24" />} />;
}
