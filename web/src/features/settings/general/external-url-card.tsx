import { useEffect, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import { settingsApi } from "@/api/settings";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useConfig } from "@/hooks/use-config";
import { errorMessage } from "@/lib/api";
import { Field, SettingsCard } from "../settings-ui";

/** Public URL used for "open in Jellyfin/Emby" links (/api/setExternalUrl). */
export function ExternalUrlCard() {
  const { t } = useTranslation();
  const qc = useQueryClient();
  const { data: config } = useConfig();
  const current = (config?.settings?.EXTERNAL_URL as string | undefined) ?? "";
  const [url, setUrl] = useState(current);

  useEffect(() => setUrl(current), [current]);

  const save = useMutation({
    mutationFn: () => settingsApi.setExternalUrl(url.trim()),
    onSuccess: () => {
      toast.success(t("SETTINGS_SAVED"));
      qc.invalidateQueries({ queryKey: ["config"] });
    },
    onError: (e) => toast.error(errorMessage(e)),
  });

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        save.mutate();
      }}
    >
      <SettingsCard
        title={t("SETTINGS_PAGE.EXTERNAL_URL")}
        description={t("WS.SETTINGS_EXTERNAL_URL_DESCRIPTION")}
        footer={
          <Button type="submit" size="sm" disabled={save.isPending || url.trim() === current}>
            {save.isPending && <Loader2 className="animate-spin" />}
            {t("SETTINGS_PAGE.UPDATE")}
          </Button>
        }
      >
        <Field label={t("SETTINGS_PAGE.EXTERNAL_URL")} htmlFor="ExternalUrl">
          <Input
            id="ExternalUrl"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="https://jellyfin.example.com"
            autoComplete="off"
          />
        </Field>
      </SettingsCard>
    </form>
  );
}
