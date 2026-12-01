import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { MapPin } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { ErrorState } from "@/components/states";
import { activityApi } from "@/api/activity";

export function IpInfoDialog({ ip, onClose }: { ip: string | null; onClose: () => void }) {
  const { t } = useTranslation();
  const q = useQuery({ queryKey: ["geo", ip], queryFn: () => activityApi.geolocate(ip!), enabled: !!ip, retry: false });
  const g = q.data;
  const lat = g?.location?.latitude;
  const lon = g?.location?.longitude;
  const rows: [string, unknown][] = g
    ? [
        [t("CITY"), g.city?.names?.en],
        [t("REGION"), g.subdivisions?.[0]?.names?.en],
        [t("COUNTRY"), g.country?.names?.en],
        [t("POSTCODE"), g.postal?.code],
        [t("ORGANIZATION"), g.traits?.autonomous_system_organization],
        [t("TIMEZONE"), g.location?.time_zone],
        [t("LATITUDE"), lat],
        [t("LONGITUDE"), lon],
      ]
    : [];

  return (
    <Dialog open={!!ip} onOpenChange={(o) => !o && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <MapPin className="size-4 text-primary" />
            {t("GEOLOCATION_INFO_FOR")} {ip}
          </DialogTitle>
        </DialogHeader>
        {q.isPending ? (
          <Skeleton className="h-40" />
        ) : q.isError ? (
          <ErrorState error={q.error} />
        ) : (
          <>
            <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 text-sm">
              {rows
                .filter(([, v]) => v !== undefined && v !== null && v !== "")
                .map(([k, v]) => (
                  <div key={k} className="contents">
                    <dt className="text-muted-foreground">{k}</dt>
                    <dd>{String(v)}</dd>
                  </div>
                ))}
            </dl>
            {lat !== undefined && lon !== undefined && (
              <a
                className="text-sm text-primary hover:underline"
                href={`https://www.openstreetmap.org/?mlat=${lat}&mlon=${lon}#map=11/${lat}/${lon}`}
                target="_blank"
                rel="noreferrer"
              >
                OpenStreetMap ↗
              </a>
            )}
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
