import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { Clock, History, PlayCircle, type LucideIcon } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { SectionTitle } from "@/components/layout/page-header";
import { EmptyState, ErrorState } from "@/components/states";
import { RecentlyAdded } from "@/components/media/recently-added";
import { UserAvatar } from "@/components/media/poster";
import { intervalToDate, libraryDetailApi, type GenreStat, type LibraryRow } from "@/api/library-detail";
import { formatDuration, formatNumber, timeAgo } from "@/lib/format";
import { GlobalStats } from "./global-stats";
import { MediaCard, posterGrid } from "./media-card";
import { num } from "./utils";

function GenreBars({
  title,
  icon: Icon,
  rows,
  value,
  format,
}: {
  title: string;
  icon: LucideIcon;
  rows: GenreStat[];
  value: (g: GenreStat) => number;
  format: (n: number) => string;
}) {
  const top = [...rows].sort((a, b) => value(b) - value(a)).slice(0, 10);
  const max = Math.max(1, ...top.map(value));
  return (
    <Card className="p-4">
      <div className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
        <Icon className="size-4 text-primary" />
        {title}
      </div>
      <ol className="flex flex-col gap-1.5">
        {top.map((g) => (
          <li key={g.genre} className="relative flex items-center gap-2 rounded-md px-2 py-1 text-sm">
            <span
              aria-hidden
              className="absolute inset-y-0 left-0 rounded-md bg-primary/10"
              style={{ width: `${(value(g) / max) * 100}%` }}
            />
            <span className="relative min-w-0 flex-1 truncate">{g.genre}</span>
            <span className="relative tabular text-sm font-medium">{format(value(g))}</span>
          </li>
        ))}
      </ol>
    </Card>
  );
}

function GenreStats({ libraryId }: { libraryId: string }) {
  const { t } = useTranslation();
  const q = useQuery({ queryKey: ["libraryGenres", libraryId], queryFn: () => libraryDetailApi.genres(libraryId), refetchInterval: 300_000 });
  if (q.isError || (q.data && q.data.length === 0)) return null;
  return (
    <section>
      <SectionTitle>{t("GENRES")}</SectionTitle>
      {q.isPending ? (
        <div className="grid gap-4 md:grid-cols-2">
          <Skeleton className="h-72" />
          <Skeleton className="h-72" />
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          <GenreBars
            title={t("TOTAL_PLAYS")}
            icon={PlayCircle}
            rows={q.data}
            value={(g) => num(g.plays)}
            format={(n) => formatNumber(n)}
          />
          <GenreBars
            title={t("SETTINGS_PAGE.DURATION")}
            icon={Clock}
            rows={q.data}
            value={(g) => num(g.duration)}
            format={(n) => formatDuration(n)}
          />
        </div>
      )}
    </section>
  );
}

function LastWatched({ libraryId }: { libraryId: string }) {
  const { t } = useTranslation();
  const q = useQuery({
    queryKey: ["libraryLastPlayed", libraryId],
    queryFn: () => libraryDetailApi.lastPlayed(libraryId),
    refetchInterval: 300_000,
  });
  return (
    <section>
      <SectionTitle>{t("LAST_WATCHED")}</SectionTitle>
      {q.isPending ? (
        <div className={posterGrid}>
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="aspect-[2/3]" />
          ))}
        </div>
      ) : q.isError ? (
        <ErrorState error={q.error} onRetry={() => q.refetch()} />
      ) : q.data.length === 0 ? (
        <EmptyState icon={History} title={t("ERROR_MESSAGES.NO_ACTIVITY")} className="py-8" />
      ) : (
        <div className={posterGrid}>
          {q.data.map((r) => (
            <div key={`${r.Id}-${r.EpisodeId ?? ""}`} className="min-w-0">
              <MediaCard
                to={`/libraries/item/${r.EpisodeId || r.Id}`}
                imageId={r.Id}
                blurhash={r.PrimaryImageHash}
                archived={r.archived}
                title={r.Name}
                subtitle={r.EpisodeName ? `S${r.SeasonNumber ?? "?"}E${r.EpisodeNumber ?? "?"} · ${r.EpisodeName}` : undefined}
              />
              <Link to={`/users/${r.UserId}`} className="mt-1 flex min-w-0 items-center gap-1.5 text-xs hover:underline">
                <UserAvatar id={r.UserId} name={r.UserName} className="size-4 text-[8px]" />
                <span className="truncate">{r.UserName}</span>
                <span className="ml-auto shrink-0 text-muted-foreground">{timeAgo(intervalToDate(r.LastPlayed))}</span>
              </Link>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

export function LibraryOverviewTab({ library }: { library: LibraryRow }) {
  const { t } = useTranslation();
  return (
    <div className="flex flex-col gap-10">
      <GlobalStats
        title={t("LIBRARY_INFO.LIBRARY_STATS")}
        queryKey={["libraryStats", library.Id]}
        fetcher={(hours) => libraryDetailApi.periodStats(library.Id, hours)}
      />
      <GenreStats libraryId={library.Id} />
      {!library.archived && <RecentlyAdded libraryId={library.Id} />}
      <LastWatched libraryId={library.Id} />
    </div>
  );
}
