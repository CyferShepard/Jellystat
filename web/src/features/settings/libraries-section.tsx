import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { Film, Folder, Music, Tv } from "lucide-react";
import { settingsApi, type TrackedLibrary } from "@/api/settings";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import { EmptyState, ErrorState } from "@/components/states";
import { errorMessage } from "@/lib/api";
import { itemImage } from "@/lib/images";
import { SettingsCard } from "./settings-ui";

const KEY = ["settings", "trackedLibraries"];

export function LibrariesSection() {
  const { t } = useTranslation();
  const q = useQuery({ queryKey: KEY, queryFn: settingsApi.trackedLibraries });

  return (
    <SettingsCard title={t("SETTINGS_PAGE.SELECT_LIBRARIES_TO_IMPORT")} description={t("SETTINGS_PAGE.SELECT_LIBRARIES_TO_IMPORT_TOOLTIP")}>
      {q.isPending ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-48" />
          ))}
        </div>
      ) : q.error ? (
        <ErrorState error={q.error} onRetry={() => q.refetch()} />
      ) : q.data.length === 0 ? (
        <EmptyState icon={Folder} title={t("WS.NO_LIBRARIES")} />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {q.data.map((lib) => (
            <LibraryToggleCard key={lib.Id} lib={lib} />
          ))}
        </div>
      )}
    </SettingsCard>
  );
}

function typeInfo(type: string | undefined) {
  switch (type) {
    case "tvshows":
      return { icon: Tv, key: "SERIES" };
    case "movies":
      return { icon: Film, key: "MOVIES" };
    case "music":
      return { icon: Music, key: "MUSIC" };
    default:
      return { icon: Folder, key: "WS.MIXED" };
  }
}

function LibraryToggleCard({ lib }: { lib: TrackedLibrary }) {
  const { t } = useTranslation();
  const qc = useQueryClient();
  const [imgOk, setImgOk] = useState(true);
  const { icon: Icon, key } = typeInfo(lib.CollectionType);

  const toggle = useMutation({
    mutationFn: () => settingsApi.toggleExcludedLibrary(lib.Id),
    onMutate: () => {
      qc.setQueryData<TrackedLibrary[]>(KEY, (old) => old?.map((l) => (l.Id === lib.Id ? { ...l, Tracked: !l.Tracked } : l)));
    },
    onError: (e) => {
      qc.setQueryData<TrackedLibrary[]>(KEY, (old) => old?.map((l) => (l.Id === lib.Id ? { ...l, Tracked: lib.Tracked } : l)));
      toast.error(errorMessage(e));
    },
  });

  return (
    <Card className="overflow-hidden">
      <div className="relative aspect-video bg-muted">
        {imgOk ? (
          <img
            src={itemImage(lib.Id, { width: 640, quality: 60 })}
            alt=""
            loading="lazy"
            onError={() => setImgOk(false)}
            className={lib.Tracked ? "size-full object-cover" : "size-full object-cover opacity-40 grayscale"}
          />
        ) : (
          <div className="flex size-full items-center justify-center text-muted-foreground">
            <Icon className="size-10" />
          </div>
        )}
      </div>
      <div className="flex items-center gap-3 p-4">
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium">{lib.Name}</p>
          <p className="mt-0.5 flex items-center gap-1 text-xs text-muted-foreground">
            <Icon className="size-3.5" />
            {t(key)}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs text-muted-foreground">{t("LIBRARY_CARD.TRACKED")}</span>
          <Switch
            checked={lib.Tracked}
            disabled={toggle.isPending}
            onCheckedChange={() => toggle.mutate()}
            aria-label={`${t("LIBRARY_CARD.TRACKED")}: ${lib.Name}`}
          />
        </div>
      </div>
    </Card>
  );
}
