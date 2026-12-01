import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Clock, Film, Music, Tv } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Poster } from "@/components/media/poster";
import { formatDate, formatDuration, formatTime } from "@/lib/format";
import { dayKey, MEDIA_TYPES, type GroupedTimelineEntry } from "./helpers";

const typeIcon = { [MEDIA_TYPES.Shows]: Tv, [MEDIA_TYPES.Music]: Music } as Record<string, typeof Film>;

function dateRange(e: GroupedTimelineEntry) {
  const sameDay = dayKey(e.FirstActivityDate) === dayKey(e.LastActivityDate);
  if (sameDay || e.MediaType === MEDIA_TYPES.Movies) return formatTime(e.LastActivityDate);
  return `${formatDate(e.FirstActivityDate)} – ${formatDate(e.LastActivityDate)}`;
}

export function TimelineEntryCard({ entry: e }: { entry: GroupedTimelineEntry }) {
  const { t } = useTranslation();
  const Icon = (e.MediaType && typeIcon[e.MediaType]) || Film;
  const isShow = e.MediaType === MEDIA_TYPES.Shows;
  const posterType = isShow ? "Series" : e.MediaType === MEDIA_TYPES.Music ? "Audio" : "Movie";

  return (
    <div className="relative pl-8 sm:pl-10">
      {/* dot on the rail */}
      <span
        aria-hidden
        className="absolute left-[9px] top-5 flex size-3.5 items-center justify-center rounded-full border-2 border-background bg-primary sm:left-[13px]"
      />
      <Link
        to={`/libraries/item/${e.NowPlayingItemId}`}
        className="group flex gap-3 rounded-xl border bg-card p-2.5 transition-colors hover:bg-muted/40 sm:gap-4 sm:p-3"
      >
        <Poster
          id={e.NowPlayingItemId}
          type={posterType}
          ratio={e.MediaType === MEDIA_TYPES.Music ? "square" : "poster"}
          width={160}
          className="w-14 shrink-0 shadow-md transition-transform duration-200 group-hover:-translate-y-0.5 sm:w-16"
        />
        <div className="flex min-w-0 flex-1 flex-col justify-center gap-1">
          <div className="flex items-start justify-between gap-2">
            <p className="truncate font-medium group-hover:underline">{e.Title}</p>
            <Icon className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
          </div>
          {e.SeasonName && <p className="truncate text-sm text-muted-foreground">{e.SeasonName}</p>}
          <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
            <span className="tabular">{dateRange(e)}</span>
            {isShow && e.EpisodeCount > 0 && (
              <Badge variant="secondary">
                {e.EpisodeCount} {t("TIMELINE_PAGE.EPISODES", { count: e.EpisodeCount })}
              </Badge>
            )}
            {Number(e.TotalPlaybackDuration) > 0 && (
              <Badge variant="outline" className="text-muted-foreground">
                <Clock />
                {formatDuration(e.TotalPlaybackDuration)}
              </Badge>
            )}
          </div>
        </div>
      </Link>
    </div>
  );
}
