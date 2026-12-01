import { useQuery, keepPreviousData } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { statsApi } from "@/api/stats";
import { statisticsApi } from "@/api/statistics";
import { ChartCard } from "@/components/charts/chart-card";
import { SegmentedBar, type Segment } from "@/components/charts/segmented-bar";
import { OTHER_COLOR, SERIES_COLORS } from "@/components/charts/chart-theme";
import { formatNumber } from "@/lib/format";

const METHOD_ORDER = ["DirectPlay", "DirectStream", "Transcode"];
const METHOD_KEYS: Record<string, string> = { DirectPlay: "DIRECT", DirectStream: "DIRECT_STREAM", Transcode: "TRANSCODE" };

export function PlayMethodCard({ days }: { days: number }) {
  const { t } = useTranslation();
  const q = useQuery({
    queryKey: ["playbackMethods", days],
    queryFn: () => statsApi.playbackMethods(days),
    placeholderData: keepPreviousData,
    refetchInterval: 300_000,
  });
  const rows = (q.data ?? []).filter((r) => Number(r.Count) > 0);
  // fixed slot per method so colors never depend on rank
  const ordered = [
    ...METHOD_ORDER.map((m) => rows.find((r) => r.Name === m)).filter((r) => !!r),
    ...rows.filter((r) => !METHOD_ORDER.includes(r.Name)),
  ];
  const segments: Segment[] = ordered.slice(0, SERIES_COLORS.length).map((r, i) => ({
    key: r.Name ?? String(i),
    label: METHOD_KEYS[r.Name] ? t(METHOD_KEYS[r.Name]) : (r.Name ?? "—"),
    value: Number(r.Count),
    color: SERIES_COLORS[i],
  }));

  return (
    <ChartCard
      title={t("WS.PLAYBACK_METHODS")}
      description={t("WS.STATS_PLAYS_IN_PERIOD")}
      loading={q.isPending}
      fetching={q.isFetching && !q.isPending}
      error={q.error}
      onRetry={() => q.refetch()}
      empty={!!q.data && segments.length === 0}
      height={160}
    >
      <SegmentedBar segments={segments} format={(v) => formatNumber(v)} />
    </ChartCard>
  );
}

const TYPE_ORDER = ["Movie", "Series", "Audio", "Other"] as const;
const TYPE_KEYS: Record<(typeof TYPE_ORDER)[number], string> = { Movie: "MOVIES", Series: "SERIES", Audio: "MUSIC", Other: "WS.OTHER" };

export function MediaTypeCard({ days }: { days: number }) {
  const { t } = useTranslation();
  const q = useQuery({
    queryKey: ["viewsByLibraryType", days],
    queryFn: () => statisticsApi.viewsByLibraryType(days),
    placeholderData: keepPreviousData,
    refetchInterval: 300_000,
  });
  const segments: Segment[] = TYPE_ORDER.map((k, i) => ({
    key: k,
    label: t(TYPE_KEYS[k]),
    value: Number(q.data?.[k] ?? 0),
    color: k === "Other" ? OTHER_COLOR : SERIES_COLORS[i],
  })).filter((s) => s.value > 0 || s.key !== "Other");
  const total = segments.reduce((a, s) => a + s.value, 0);

  return (
    <ChartCard
      title={t("WS.STATS_PLAYS_BY_MEDIA_TYPE")}
      description={t("WS.STATS_PLAYS_IN_PERIOD")}
      loading={q.isPending}
      fetching={q.isFetching && !q.isPending}
      error={q.error}
      onRetry={() => q.refetch()}
      empty={!!q.data && total === 0}
      height={160}
    >
      <SegmentedBar segments={segments} format={(v) => formatNumber(v)} />
    </ChartCard>
  );
}
