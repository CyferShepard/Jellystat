import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { MonitorPlay, Pause, Play, Radio, Zap } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { Tooltip } from "@/components/ui/tooltip";
import { Poster, UserAvatar } from "@/components/media/poster";
import { EmptyState } from "@/components/states";
import { SectionTitle } from "@/components/layout/page-header";
import { sessionsApi, resolution, type Session } from "@/api/sessions";
import { useSocketEvent } from "@/hooks/use-socket";
import { backdropImage } from "@/lib/images";
import { formatBitrate, formatClock, formatTime, ticksToSeconds } from "@/lib/format";

function useSessions() {
  const initial = useQuery({ queryKey: ["sessions"], queryFn: sessionsApi.list, refetchInterval: 60_000 });
  const [live, setLive] = useState<Session[] | null>(null);
  useSocketEvent<Session[]>("sessions", (data) => {
    if (Array.isArray(data)) setLive(data);
  });
  const sessions = useMemo(
    () =>
      (live ?? initial.data ?? [])
        .filter((s) => s.NowPlayingItem)
        .sort((a, b) => a.Id.padStart(12, "0").localeCompare(b.Id.padStart(12, "0"))),
    [live, initial.data],
  );
  return { sessions, loading: initial.isPending && !live };
}

/** Advance the playback position locally between socket updates. */
function useTickingPosition(session: Session) {
  const base = ticksToSeconds(session.PlayState?.PositionTicks);
  const paused = session.PlayState?.IsPaused;
  const [pos, setPos] = useState(base);
  useEffect(() => {
    setPos(base);
    if (paused) return;
    const started = Date.now();
    const id = setInterval(() => setPos(base + (Date.now() - started) / 1000), 1000);
    return () => clearInterval(id);
  }, [base, paused]);
  return pos;
}

function streamInfo(s: Session, t: (k: string) => string) {
  const item = s.NowPlayingItem!;
  const tr = s.TranscodingInfo;
  const video = item.MediaStreams?.find((m) => m.Type === "Video");
  const audioIdx = s.PlayState?.AudioStreamIndex;
  const audio = audioIdx !== undefined && audioIdx >= 0 ? item.MediaStreams?.[audioIdx] : undefined;
  const subIdx = s.PlayState?.SubtitleStreamIndex;
  const sub = subIdx !== undefined && subIdx >= 0 ? item.MediaStreams?.[subIdx] : undefined;

  const videoTranscoding = !!tr && !tr.IsVideoDirect && !!video;
  const audioTranscoding = !!tr && !tr.IsAudioDirect;
  const rows: { label: string; value: string }[] = [];

  const container = item.Container ? item.Container.toUpperCase() : item.Type === "TvChannel" ? "LiveTV" : "";
  if (container) rows.push({ label: "Container", value: tr?.Container ? `${container} → ${tr.Container.toUpperCase()}` : container });
  if (video) {
    const src = `${video.Codec?.toUpperCase() ?? ""} ${resolution(video.Height)}`.trim();
    const dst = videoTranscoding ? ` → ${tr!.VideoCodec?.toUpperCase() ?? ""} ${resolution(tr!.Height)}` : "";
    rows.push({ label: t("VIDEO"), value: src + dst });
    const br = video.BitRate ? formatBitrate(video.BitRate) : "";
    const tbr = videoTranscoding && (tr!.VideoBitrate || tr!.Bitrate) ? ` → ${formatBitrate(tr!.VideoBitrate || tr!.Bitrate)}` : "";
    if (br || tbr) rows.push({ label: t("BITRATE"), value: br + tbr });
  }
  if (audio || item.Type === "Audio") {
    const src = item.Type === "Audio" ? (item.Container ?? "").toUpperCase() : `${audio?.Codec?.toUpperCase() ?? ""} ${audio?.Channels ?? ""}ch`;
    const dst = audioTranscoding && tr?.AudioCodec ? ` → ${tr.AudioCodec.toUpperCase()} ${tr.AudioChannels ?? ""}ch` : "";
    rows.push({ label: t("AUDIO"), value: (src + dst).trim() });
  }
  if (sub?.DisplayTitle) rows.push({ label: t("SUBTITLES"), value: sub.DisplayTitle });

  return { rows, transcoding: videoTranscoding || audioTranscoding, reasons: tr?.TranscodeReasons ?? [] };
}

function SessionCard({ s }: { s: Session }) {
  const { t } = useTranslation();
  const item = s.NowPlayingItem!;
  const pos = useTickingPosition(s);
  const runtime = ticksToSeconds(item.RunTimeTicks);
  const pct = runtime ? (pos / runtime) * 100 : 0;
  const imageId = item.Type === "Episode" && item.SeriesId ? item.SeriesId : item.Id;
  const backdropId = item.SeriesId ?? item.Id;
  const info = streamInfo(s, t);
  const paused = s.PlayState?.IsPaused;
  const isLive = item.Type === "TvChannel" || !!item.CurrentProgram;
  const eta = runtime && !paused ? new Date(Date.now() + (runtime - pos) * 1000) : null;

  const title = item.SeriesName ?? item.Name;
  const subtitle =
    item.Type === "Episode"
      ? `S${item.ParentIndexNumber ?? "?"}:E${item.IndexNumber ?? "?"} · ${item.Name}`
      : item.Type === "Audio"
        ? item.Artists?.join(", ")
        : item.CurrentProgram?.Name;

  return (
    <Card className="relative overflow-hidden">
      <div
        aria-hidden
        className="absolute inset-0 bg-cover bg-center opacity-25 dark:opacity-30"
        style={{ backgroundImage: `url(${backdropImage(backdropId, { width: 800, quality: 50 })})` }}
      />
      <div aria-hidden className="absolute inset-0 bg-gradient-to-r from-card via-card/90 to-card/60" />
      <div className="relative flex gap-4 p-4">
        <Link to={`/libraries/item/${item.Id}`} className="w-20 shrink-0 sm:w-24">
          <Poster id={imageId} type={item.Type} ratio={item.Type === "Audio" ? "square" : "poster"} width={200} className="shadow-lg" />
        </Link>
        <div className="flex min-w-0 flex-1 flex-col">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <Link to={`/libraries/item/${item.SeriesId ?? item.Id}`} className="block truncate font-semibold hover:underline">
                {title}
              </Link>
              {subtitle && <p className="truncate text-sm text-muted-foreground">{subtitle}</p>}
            </div>
            <Tooltip
              content={
                info.reasons.length ? (
                  <div>
                    <div className="mb-1 font-medium">{t("TRANSCODE_REASONS")}</div>
                    {info.reasons.map((r) => (
                      <div key={r}>{r}</div>
                    ))}
                  </div>
                ) : null
              }
            >
              <Badge variant={info.transcoding ? "warning" : "success"} className="shrink-0">
                {info.transcoding ? <Zap /> : <Play />}
                {info.transcoding ? t("SESSIONS.TRANSCODE") : t("SESSIONS.DIRECT_PLAY")}
              </Badge>
            </Tooltip>
          </div>

          <dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-3 gap-y-0.5 text-xs">
            {info.rows.map((r) => (
              <div key={r.label} className="contents">
                <dt className="text-muted-foreground">{r.label}</dt>
                <dd className="truncate">{r.value}</dd>
              </div>
            ))}
          </dl>

          <div className="mt-auto pt-3">
            <div className="mb-1.5 flex items-center justify-between gap-2 text-xs">
              <Link to={`/users/${s.UserId}`} className="flex min-w-0 items-center gap-2 hover:underline">
                <UserAvatar id={s.UserId} name={s.UserName} className="size-5 text-[9px]" />
                <span className="truncate font-medium">{s.UserName}</span>
              </Link>
              <span className="flex items-center gap-1.5 truncate text-muted-foreground">
                {s.Client} · {s.DeviceName}
              </span>
            </div>
            {isLive ? (
              <Badge variant="danger">
                <Radio /> LIVE
              </Badge>
            ) : (
              <>
                <Progress value={pct} indicatorClassName={paused ? "bg-muted-foreground" : undefined} />
                <div className="mt-1 flex items-center justify-between text-[11px] tabular text-muted-foreground">
                  <span className="flex items-center gap-1">
                    {paused && <Pause className="size-3" />}
                    {formatClock(pos)} / {formatClock(runtime)}
                  </span>
                  {eta && <span>{t("WS.ENDS_AT", { time: formatTime(eta) })}</span>}
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </Card>
  );
}

export function LiveSessions() {
  const { t } = useTranslation();
  const { sessions, loading } = useSessions();

  return (
    <section>
      <SectionTitle
        actions={
          sessions.length > 0 && (
            <Badge variant="success" className="gap-1.5">
              <span className="size-1.5 animate-pulse rounded-full bg-success" />
              {sessions.length} {t("UNITS.STREAMS").toLowerCase()}
            </Badge>
          )
        }
      >
        {t("HOME_PAGE.SESSIONS")}
      </SectionTitle>
      {loading ? (
        <div className="grid gap-4 lg:grid-cols-2 2xl:grid-cols-3">
          <Skeleton className="h-44" />
          <Skeleton className="hidden h-44 lg:block" />
        </div>
      ) : sessions.length === 0 ? (
        <EmptyState icon={MonitorPlay} title={t("SESSIONS.NO_SESSIONS")} className="py-8" />
      ) : (
        <div className="grid gap-4 lg:grid-cols-2 2xl:grid-cols-3">
          {sessions.map((s) => (
            <SessionCard key={s.Id} s={s} />
          ))}
        </div>
      )}
    </section>
  );
}
