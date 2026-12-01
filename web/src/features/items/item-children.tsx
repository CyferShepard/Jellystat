import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { Tv } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { SectionTitle } from "@/components/layout/page-header";
import { EmptyState, ErrorState } from "@/components/states";
import { itemsApi, type EpisodeRow, type SeasonRow } from "@/api/items";
import { formatBytes, formatClock, ticksToSeconds } from "@/lib/format";
import { MediaCard, posterGrid, wideGrid } from "@/features/libraries/media-card";

const n = (v: unknown) => Number(v ?? 0) || 0;
const byIndex = <T extends { IndexNumber: number | null }>(a: T, b: T) => (a.IndexNumber ?? 0) - (b.IndexNumber ?? 0);

function EpisodeGrid({ seasonId }: { seasonId: string }) {
  const { t } = useTranslation();
  const q = useQuery({ queryKey: ["episodes", seasonId], queryFn: () => itemsApi.episodes(seasonId), refetchInterval: 300_000 });
  const rows = useMemo(() => [...(q.data ?? [])].sort(byIndex), [q.data]);

  if (q.isPending)
    return (
      <div className={wideGrid}>
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="aspect-video" />
        ))}
      </div>
    );
  if (q.isError) return <ErrorState error={q.error} onRetry={() => q.refetch()} />;
  if (rows.length === 0) return <EmptyState icon={Tv} title={t("WS.NO_ITEMS")} className="py-8" />;
  return (
    <div className={wideGrid}>
      {rows.map((e: EpisodeRow) => (
        <MediaCard
          key={e.Id}
          to={`/libraries/item/${e.EpisodeId}`}
          imageId={e.EpisodeId}
          type="Episode"
          ratio="wide"
          archived={e.archived}
          title={e.Name}
          subtitle={`S${e.ParentIndexNumber ?? 0} · E${e.IndexNumber ?? 0}${n(e.RunTimeTicks) ? ` · ${formatClock(ticksToSeconds(e.RunTimeTicks))}` : ""}`}
          badge={n(e.Size) ? formatBytes(n(e.Size)) : undefined}
        />
      ))}
    </div>
  );
}

function SeriesChildren({ seriesId }: { seriesId: string }) {
  const { t } = useTranslation();
  const q = useQuery({ queryKey: ["seasons", seriesId], queryFn: () => itemsApi.seasons(seriesId), refetchInterval: 300_000 });
  const seasons = useMemo(() => [...(q.data ?? [])].sort(byIndex), [q.data]);
  const [picked, setPicked] = useState<string | null>(null);
  const current = picked ?? seasons[0]?.Id ?? null;

  return (
    <div className="flex flex-col gap-10">
      <section>
        <SectionTitle>{t("SEASONS")}</SectionTitle>
        {q.isPending ? (
          <div className={posterGrid}>
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="aspect-[2/3]" />
            ))}
          </div>
        ) : q.isError ? (
          <ErrorState error={q.error} onRetry={() => q.refetch()} />
        ) : seasons.length === 0 ? (
          <EmptyState icon={Tv} title={t("WS.NO_ITEMS")} className="py-8" />
        ) : (
          <div className={posterGrid}>
            {seasons.map((s: SeasonRow) => (
              <MediaCard
                key={s.Id}
                to={`/libraries/item/${s.Id}`}
                imageId={s.Id}
                fallbackImageId={s.SeriesId}
                type="Season"
                blurhash={s.PrimaryImageHash}
                archived={s.archived}
                title={s.Name}
                subtitle={`${n(s.Episodes)} ${t("EPISODES").toLowerCase()}`}
                badge={n(s.Size) ? formatBytes(n(s.Size)) : undefined}
              />
            ))}
          </div>
        )}
      </section>

      {seasons.length > 0 && current && (
        <section>
          <SectionTitle>{t("EPISODES")}</SectionTitle>
          <div className="mb-4 flex gap-1.5 overflow-x-auto pb-1 scrollbar-thin">
            {seasons.map((s) => (
              <Button
                key={s.Id}
                size="sm"
                variant={s.Id === current ? "secondary" : "ghost"}
                className="shrink-0"
                onClick={() => setPicked(s.Id)}
              >
                {s.Name}
              </Button>
            ))}
          </div>
          <EpisodeGrid seasonId={current} />
        </section>
      )}
    </div>
  );
}

/** Seasons/episodes of a Series, or episodes of a Season. */
export function ItemChildren({ type, id }: { type: string; id: string }) {
  const { t } = useTranslation();
  if (type === "Series") return <SeriesChildren seriesId={id} />;
  if (type === "Season")
    return (
      <section>
        <SectionTitle>{t("EPISODES")}</SectionTitle>
        <EpisodeGrid seasonId={id} />
      </section>
    );
  return null;
}
