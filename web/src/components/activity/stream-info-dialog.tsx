import { useTranslation } from "react-i18next";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import type { PlaybackActivity } from "@/api/activity";
import { resolution } from "@/api/sessions";
import { formatBitrate } from "@/lib/format";

function Row({ label, source, stream }: { label: string; source?: React.ReactNode; stream?: React.ReactNode }) {
  if (!source && !stream) return null;
  return (
    <tr className="border-b last:border-0">
      <td className="py-1.5 pr-3 text-muted-foreground">{label}</td>
      <td className="py-1.5 pr-3">{source ?? "—"}</td>
      <td className="py-1.5">{stream ?? "—"}</td>
    </tr>
  );
}

export function StreamInfoDialog({ row, onClose }: { row: PlaybackActivity | null; onClose: () => void }) {
  const { t } = useTranslation();
  const tr = row?.TranscodingInfo;
  const video = row?.MediaStreams?.find((s) => s.Type === "Video");
  const audio = row?.MediaStreams?.find((s) => s.Type === "Audio");
  const vDirect = !tr || tr.IsVideoDirect;
  const aDirect = !tr || tr.IsAudioDirect;

  return (
    <Dialog open={!!row} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-xl">
        <DialogHeader>
          <DialogTitle>{t("ACTIVITY_TABLE.MODAL.HEADER")}</DialogTitle>
        </DialogHeader>
        {row && (
          <div className="flex flex-col gap-4 text-sm">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant={row.PlayMethod?.includes("Transcode") ? "warning" : "success"}>{row.PlayMethod ?? "—"}</Badge>
              {tr?.TranscodeReasons?.map((r) => (
                <Badge key={r} variant="secondary">
                  {r}
                </Badge>
              ))}
            </div>
            {!row.MediaStreams ? (
              <p className="text-muted-foreground">{t("ERROR_MESSAGES.NO_STATS")}</p>
            ) : (
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b text-xs uppercase tracking-wide text-muted-foreground">
                    <th className="py-1.5" />
                    <th className="py-1.5">{t("SOURCE_DETAILS")}</th>
                    <th className="py-1.5">{t("STREAM_DETAILS")}</th>
                  </tr>
                </thead>
                <tbody>
                  <Row label={t("CONTAINER")} source={row.OriginalContainer?.toUpperCase()} stream={(tr?.Container ?? row.OriginalContainer)?.toUpperCase()} />
                  {video && (
                    <>
                      <Row label={t("VIDEO")} source={t("DIRECT")} stream={vDirect ? t("DIRECT") : t("TRANSCODE")} />
                      <Row label={t("CODEC")} source={video.Codec?.toUpperCase()} stream={vDirect ? video.Codec?.toUpperCase() : tr?.VideoCodec?.toUpperCase()} />
                      <Row
                        label={t("WS.RESOLUTION")}
                        source={video.Height ? `${video.Width}×${video.Height} (${resolution(video.Height)})` : undefined}
                        stream={vDirect ? (video.Height ? `${video.Width}×${video.Height}` : undefined) : tr?.Height ? `${tr.Width}×${tr.Height} (${resolution(tr.Height)})` : undefined}
                      />
                      <Row label={t("BITRATE")} source={formatBitrate(video.BitRate)} stream={vDirect ? formatBitrate(video.BitRate) : formatBitrate(tr?.VideoBitrate ?? tr?.Bitrate)} />
                      <Row label={t("FRAMERATE")} source={video.RealFrameRate?.toFixed(2)} stream={vDirect ? video.RealFrameRate?.toFixed(2) : undefined} />
                      <Row label={t("DYNAMIC_RANGE")} source={video.VideoRange} stream={vDirect ? video.VideoRange : "SDR"} />
                      <Row label={t("ASPECT_RATIO")} source={video.AspectRatio} stream={vDirect ? video.AspectRatio : undefined} />
                    </>
                  )}
                  {audio && (
                    <>
                      <Row label={t("AUDIO")} source={t("DIRECT")} stream={aDirect ? t("DIRECT") : t("TRANSCODE")} />
                      <Row label={t("CODEC")} source={audio.Codec?.toUpperCase()} stream={aDirect ? audio.Codec?.toUpperCase() : tr?.AudioCodec?.toUpperCase()} />
                      <Row label={t("CHANNELS")} source={audio.Channels} stream={aDirect ? audio.Channels : tr?.AudioChannels} />
                      <Row label={t("BITRATE")} source={formatBitrate(audio.BitRate)} stream={aDirect ? formatBitrate(audio.BitRate) : formatBitrate(tr?.AudioBitrate)} />
                      <Row label={t("LANGUAGE")} source={audio.Language} stream={audio.Language} />
                    </>
                  )}
                </tbody>
              </table>
            )}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
