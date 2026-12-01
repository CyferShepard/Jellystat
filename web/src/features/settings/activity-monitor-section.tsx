import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { AlertTriangle, Gauge, Loader2 } from "lucide-react";
import { settingsApi, type ActivityMonitorSettings } from "@/api/settings";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { ErrorState } from "@/components/states";
import { errorMessage } from "@/lib/api";
import { Field, SettingsCard } from "./settings-ui";

export function ActivityMonitorSection() {
  const { t } = useTranslation();
  const qc = useQueryClient();
  const q = useQuery({ queryKey: ["settings", "activityMonitor"], queryFn: settingsApi.activityMonitor });
  const [form, setForm] = useState<ActivityMonitorSettings>({ activeSessionsInterval: 1000, idleInterval: 5000 });

  useEffect(() => {
    if (q.data) setForm(q.data);
  }, [q.data]);

  const save = useMutation({
    mutationFn: () => settingsApi.setActivityMonitor(form),
    onSuccess: (data) => {
      qc.setQueryData(["settings", "activityMonitor"], data);
      toast.success(t("SETTINGS_PAGE.ACTIVITY_MONITOR_SETTINGS_SUCCESS"));
    },
    onError: (e) => toast.error(errorMessage(e) || t("SETTINGS_PAGE.ACTIVITY_MONITOR_SETTINGS_ERROR")),
  });

  const invalid = form.activeSessionsInterval > form.idleInterval;
  const set = (k: keyof ActivityMonitorSettings) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [k]: parseInt(e.target.value, 10) || 0 }));

  if (q.error) return <ErrorState error={q.error} onRetry={() => q.refetch()} />;

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        save.mutate();
      }}
      className="flex flex-col gap-6"
    >
      <SettingsCard
        title={t("SETTINGS_PAGE.ACTIVITY_MONITOR")}
        description={t("SETTINGS_PAGE.REALTIME_UPDATE_INFO")}
        footer={
          <Button type="submit" size="sm" disabled={save.isPending || q.isPending || invalid}>
            {save.isPending && <Loader2 className="animate-spin" />}
            {t("SETTINGS_PAGE.UPDATE")}
          </Button>
        }
      >
        <div className="flex gap-3 rounded-lg border bg-muted/40 p-3 text-sm">
          <Gauge className="mt-0.5 size-4 shrink-0 text-primary" />
          <div>
            <p className="font-medium">{t("SETTINGS_PAGE.POLLING_INFO_TITLE")}</p>
            <p className="mt-1 text-xs text-muted-foreground">{t("SETTINGS_PAGE.POLLING_INFO")}</p>
          </div>
        </div>
        {q.isPending ? (
          <div className="grid gap-5 sm:grid-cols-2">
            <Skeleton className="h-16" />
            <Skeleton className="h-16" />
          </div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label={t("SETTINGS_PAGE.ACTIVE_SESSIONS_INTERVAL")} htmlFor="activeSessionsInterval" hint={t("SETTINGS_PAGE.ACTIVE_SESSIONS_HELP")}>
              <Input
                id="activeSessionsInterval"
                type="number"
                min={500}
                max={10000}
                step={100}
                required
                value={form.activeSessionsInterval}
                onChange={set("activeSessionsInterval")}
              />
            </Field>
            <Field label={t("SETTINGS_PAGE.IDLE_INTERVAL")} htmlFor="idleInterval" hint={t("SETTINGS_PAGE.IDLE_HELP")}>
              <Input
                id="idleInterval"
                type="number"
                min={1000}
                max={30000}
                step={1000}
                required
                value={form.idleInterval}
                onChange={set("idleInterval")}
              />
            </Field>
          </div>
        )}
        {invalid && (
          <div className="flex items-center gap-2 rounded-lg border border-warning/30 bg-warning/10 px-3 py-2 text-sm text-warning">
            <AlertTriangle className="size-4 shrink-0" />
            {t("SETTINGS_PAGE.INTERVAL_WARNING")}
          </div>
        )}
      </SettingsCard>
    </form>
  );
}
