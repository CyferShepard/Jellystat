import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { settingsApi, type PreferredAdmin } from "@/api/settings";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { useConfig } from "@/hooks/use-config";
import { errorMessage } from "@/lib/api";
import { SettingRow } from "../settings-ui";

/** Preferred admin account used for server API calls (/proxy/getAdminUsers + /api/setPreferredAdmin). */
export function PreferredAdminRow() {
  const { t } = useTranslation();
  const qc = useQueryClient();
  const { data: config } = useConfig();
  const admins = useQuery({ queryKey: ["settings", "admins"], queryFn: settingsApi.adminUsers });
  const selected = config?.settings?.preferred_admin as PreferredAdmin | undefined;

  const save = useMutation({
    mutationFn: (a: { Id: string; Name: string }) => settingsApi.setPreferredAdmin(a.Id, a.Name),
    onSuccess: () => {
      toast.success(t("SETTINGS_SAVED"));
      qc.invalidateQueries({ queryKey: ["config"] });
    },
    onError: (e) => toast.error(errorMessage(e)),
  });

  const list = Array.isArray(admins.data) ? [...admins.data].sort((a, b) => a.Name.localeCompare(b.Name)) : [];

  return (
    <SettingRow label={t("SETTINGS_PAGE.SELECT_ADMIN")} description={t("WS.SETTINGS_ADMIN_DESCRIPTION")}>
      {admins.isPending ? (
        <Skeleton className="h-9 w-full" />
      ) : (
        <Select
          value={selected?.userid ?? ""}
          disabled={save.isPending || !!admins.error}
          onValueChange={(id) => {
            const a = list.find((x) => x.Id === id);
            if (a) save.mutate(a);
          }}
        >
          <SelectTrigger aria-label={t("SETTINGS_PAGE.SELECT_ADMIN")}>
            <SelectValue placeholder={admins.error ? errorMessage(admins.error) : t("SETTINGS_PAGE.SELECT_AN_ADMIN")}>
              {selected?.username}
            </SelectValue>
          </SelectTrigger>
          <SelectContent>
            {list.map((a) => (
              <SelectItem key={a.Id} value={a.Id}>
                {a.Name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      )}
    </SettingRow>
  );
}
