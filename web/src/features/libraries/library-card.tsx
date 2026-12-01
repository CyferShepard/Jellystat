import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Archive, Clock, HardDrive, History, PlayCircle } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Poster } from "@/components/media/poster";
import { intervalToDate, type LibraryCardStats, type LibraryMetadata } from "@/api/library-detail";
import { formatBytes, formatDuration, formatNumber, ticksToSeconds, timeAgo } from "@/lib/format";
import { collectionIcon, collectionLabelKey, collectionUnitKey, num } from "./utils";

function Stat({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="min-w-0">
      <dt className="truncate text-[11px] uppercase tracking-wide text-muted-foreground">{label}</dt>
      <dd className="truncate text-sm font-medium tabular">{value}</dd>
    </div>
  );
}

export function LibraryCard({ lib, meta }: { lib: LibraryCardStats; meta?: LibraryMetadata }) {
  const { t } = useTranslation();
  const Icon = collectionIcon(lib.CollectionType);
  const isShows = lib.CollectionType === "tvshows";
  const last = intervalToDate(lib.LastActivity);
  const lastPlayed = lib.ItemName
    ? lib.EpisodeName
      ? `${lib.ItemName} · S${lib.SeasonNumber ?? "?"}E${lib.EpisodeNumber ?? "?"}`
      : lib.ItemName
    : t("ERROR_MESSAGES.N/A");

  return (
    <Card className="group flex flex-col overflow-hidden transition-colors hover:border-primary/40">
      <Link to={`/libraries/${lib.Id}`} className="relative block">
        <Poster
          id={lib.archived ? null : lib.Id}
          type={lib.CollectionType}
          ratio="wide"
          width={800}
          className="rounded-none rounded-t-xl"
        />
        <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-card via-card/30 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 p-4">
          <div className="min-w-0">
            <h3 className="truncate text-lg font-semibold tracking-tight group-hover:underline">{lib.Name}</h3>
            <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <Icon className="size-3.5" />
              {t(collectionLabelKey(lib.CollectionType))}
            </p>
          </div>
          {lib.archived && (
            <Badge variant="warning">
              <Archive />
              {t("ARCHIVED")}
            </Badge>
          )}
        </div>
      </Link>

      <div className="flex flex-1 flex-col gap-4 p-4 pt-2">
        <dl className="grid grid-cols-3 gap-3">
          <Stat label={t(collectionUnitKey(lib.CollectionType))} value={formatNumber(num(lib.Library_Count))} />
          {isShows ? (
            <>
              <Stat label={t("SEASONS")} value={formatNumber(num(lib.Season_Count))} />
              <Stat label={t("EPISODES")} value={formatNumber(num(lib.Episode_Count))} />
            </>
          ) : (
            <>
              <Stat label={t("LIBRARY_CARD.TOTAL_FILES")} value={formatNumber(num(meta?.files))} />
              <Stat label={t("TOTAL_PLAYS")} value={formatNumber(num(lib.Plays))} />
            </>
          )}
        </dl>

        <dl className="grid grid-cols-2 gap-x-3 gap-y-2 border-t pt-3 text-sm">
          <div className="flex items-center gap-2 text-muted-foreground">
            <HardDrive className="size-3.5 shrink-0" />
            <span className="truncate">{t("LIBRARY_CARD.LIBRARY_SIZE")}</span>
          </div>
          <dd className="truncate text-right tabular">{formatBytes(num(meta?.Size), 2)}</dd>

          <div className="flex items-center gap-2 text-muted-foreground">
            <Clock className="size-3.5 shrink-0" />
            <span className="truncate">{t("LIBRARY_CARD.TOTAL_TIME")}</span>
          </div>
          <dd className="truncate text-right tabular">{formatDuration(ticksToSeconds(lib.total_play_time))}</dd>

          {isShows && (
            <>
              <div className="flex items-center gap-2 text-muted-foreground">
                <PlayCircle className="size-3.5 shrink-0" />
                <span className="truncate">{t("TOTAL_PLAYS")}</span>
              </div>
              <dd className="truncate text-right tabular">{formatNumber(num(lib.Plays))}</dd>
            </>
          )}

          <div className="flex items-center gap-2 text-muted-foreground">
            <PlayCircle className="size-3.5 shrink-0" />
            <span className="truncate">{t("LIBRARY_CARD.TOTAL_PLAYBACK")}</span>
          </div>
          <dd className="truncate text-right tabular">{formatDuration(num(lib.total_playback_duration), { long: true })}</dd>

          <div className="flex items-center gap-2 text-muted-foreground">
            <History className="size-3.5 shrink-0" />
            <span className="truncate">{t("LIBRARY_CARD.LAST_ACTIVITY")}</span>
          </div>
          <dd className="truncate text-right">{last ? timeAgo(last) : t("ERROR_MESSAGES.NEVER")}</dd>
        </dl>

        <div className="mt-auto flex items-center gap-2 rounded-lg bg-muted/50 px-3 py-2 text-xs">
          <span className="shrink-0 text-muted-foreground">{t("LIBRARY_CARD.LAST_PLAYED")}</span>
          {lib.ItemId ? (
            <Link to={`/libraries/item/${lib.ItemId}`} className="min-w-0 flex-1 truncate text-right font-medium hover:underline">
              {lastPlayed}
            </Link>
          ) : (
            <span className="min-w-0 flex-1 truncate text-right">{lastPlayed}</span>
          )}
        </div>
      </div>
    </Card>
  );
}
