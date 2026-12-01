import { Fragment } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Archive, ChevronRight, ExternalLink, Star } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Poster } from "@/components/media/poster";
import { useConfig, useServerName } from "@/hooks/use-config";
import type { ItemDetails } from "@/api/items";
import { backdropImage } from "@/lib/images";
import { formatBytes, formatClock, formatDateTime, formatDuration, formatNumber, ticksToSeconds } from "@/lib/format";

const n = (v: unknown) => Number(v ?? 0) || 0;

function useExternalUrl(item: ItemDetails) {
  const { data: config } = useConfig();
  if (!config) return null;
  const base = (config.settings?.EXTERNAL_URL as string | undefined) || config.JF_HOST;
  if (!base) return null;
  const serverId = config.settings?.ServerID as string | undefined;
  return (
    `${base.replace(/\/+$/, "")}/web/index.html#!/${config.IS_JELLYFIN === false ? "item" : "details"}?id=` +
    (item.EpisodeId || item.Id) +
    (serverId ? `&serverId=${serverId}` : "")
  );
}

function Fact({ label, value, mono }: { label: string; value: React.ReactNode; mono?: boolean }) {
  return (
    <div className="min-w-0">
      <dt className="text-[11px] uppercase tracking-wide text-muted-foreground">{label}</dt>
      <dd className={mono ? "break-all font-mono text-xs" : "truncate text-sm font-medium tabular"}>{value}</dd>
    </div>
  );
}

export function ItemHeader({ item, tabs }: { item: ItemDetails; tabs?: React.ReactNode }) {
  const { t } = useTranslation();
  const server = useServerName();
  const externalUrl = useExternalUrl(item);
  const isChild = item.Type === "Episode" || item.Type === "Season";
  const artId = isChild && item.SeriesId ? item.SeriesId : item.Id;
  const title = item.SeriesName || item.Name;

  const crumbs = [
    item.ParentId && item.LibraryName ? { to: `/libraries/${item.ParentId}`, label: item.LibraryName } : null,
    isChild && item.SeriesId ? { to: `/libraries/item/${item.SeriesId}`, label: item.SeriesName ?? t("SERIES") } : null,
    item.Type === "Episode" && item.SeasonId ? { to: `/libraries/item/${item.SeasonId}`, label: item.SeasonName ?? t("SEASON") } : null,
  ].filter((c): c is { to: string; label: string } => !!c);

  const runtime = n(item.RunTimeTicks);
  const genres = Array.isArray(item.Genres) ? item.Genres : [];

  return (
    <div className="relative mb-6 overflow-hidden rounded-xl border">
      {!item.archived && (
        <div
          aria-hidden
          className="absolute inset-0 bg-cover bg-center opacity-30"
          style={{ backgroundImage: `url(${backdropImage(artId, { width: 1280, quality: 70 })})` }}
        />
      )}
      <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-background via-background/85 to-background/50" />
      <div className="relative flex flex-col gap-6 p-4 sm:flex-row sm:p-6">
        <div className="w-36 shrink-0 self-center sm:w-44 sm:self-start">
          <Poster
            id={item.archived ? null : artId}
            type={item.Type}
            blurhash={item.PrimaryImageHash}
            ratio={item.Type === "Audio" ? "square" : "poster"}
            width={400}
            className="shadow-2xl ring-1 ring-border"
          />
        </div>
        <div className="flex min-w-0 flex-1 flex-col">
          {crumbs.length > 0 && (
            <nav className="mb-2 flex flex-wrap items-center gap-1 text-xs text-muted-foreground">
              {crumbs.map((c, i) => (
                <Fragment key={c.to}>
                  {i > 0 && <ChevronRight className="size-3" />}
                  <Link to={c.to} className="hover:text-foreground hover:underline">
                    {c.label}
                  </Link>
                </Fragment>
              ))}
            </nav>
          )}
          <div className="flex flex-wrap items-start gap-x-3 gap-y-2">
            <h1 className="min-w-0 text-2xl font-semibold tracking-tight sm:text-3xl">
              {isChild && item.SeriesId ? (
                <Link to={`/libraries/item/${item.SeriesId}`} className="hover:underline">
                  {title}
                </Link>
              ) : (
                title
              )}
            </h1>
            {item.archived && (
              <Badge variant="warning" className="mt-1.5">
                <Archive />
                {t("ARCHIVED")}
              </Badge>
            )}
          </div>

          {item.Type === "Episode" && (
            <p className="mt-1 text-sm">
              {item.SeasonId ? (
                <Link to={`/libraries/item/${item.SeasonId}`} className="font-semibold hover:underline">
                  {item.SeasonName}
                </Link>
              ) : (
                <span className="font-semibold">{item.SeasonName}</span>
              )}{" "}
              · {t("EPISODE")} {item.IndexNumber} — {item.Name}
            </p>
          )}
          {item.Type === "Season" && <p className="mt-1 text-sm font-semibold">{item.Name}</p>}

          <div className="mt-3 flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
            <Badge variant="outline">{item.Type}</Badge>
            {item.ProductionYear && <span>{item.ProductionYear}</span>}
            {item.OfficialRating && <Badge variant="outline">{item.OfficialRating}</Badge>}
            {item.CommunityRating ? (
              <span className="flex items-center gap-1">
                <Star className="size-3.5 fill-warning text-warning" />
                {Number(item.CommunityRating).toFixed(1)}
              </span>
            ) : null}
            {genres.map((g) => (
              <Badge key={g} variant="secondary">
                {g}
              </Badge>
            ))}
          </div>

          <dl className="mt-4 grid grid-cols-2 gap-x-6 gap-y-3 sm:grid-cols-3 xl:grid-cols-5">
            <Fact label={t("TOTAL_PLAYS")} value={formatNumber(n(item.times_played))} />
            <Fact label={t("WATCH_TIME")} value={formatDuration(n(item.total_play_time), { long: true })} />
            <Fact label={t("LIBRARY_CARD.LAST_ACTIVITY")} value={item.LastActivityDate ? formatDateTime(item.LastActivityDate) : t("ERROR_MESSAGES.NEVER")} />
            {runtime > 0 && (
              <Fact
                label={item.Type === "Series" ? t("ITEM_INFO.AVERAGE_RUNTIME") : t("ITEM_INFO.RUNTIME")}
                value={formatClock(ticksToSeconds(runtime))}
              />
            )}
            {n(item.Size) > 0 && <Fact label={t("ITEM_INFO.FILE_SIZE")} value={formatBytes(n(item.Size), 2)} />}
          </dl>

          {(item.FileName || item.Path) && (
            <dl className="mt-4 flex flex-col gap-2 rounded-lg border bg-card/60 p-3">
              {item.FileName && <Fact label={t("FILE_NAME")} value={item.FileName} mono />}
              {item.Path && <Fact label={t("ITEM_INFO.FILE_PATH")} value={item.Path} mono />}
            </dl>
          )}

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
            {tabs}
            {externalUrl && (
              <Button asChild variant="outline" size="sm">
                <a href={externalUrl} target="_blank" rel="noreferrer">
                  <ExternalLink />
                  {t("WS.OPEN_IN_SERVER", { server })}
                </a>
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
