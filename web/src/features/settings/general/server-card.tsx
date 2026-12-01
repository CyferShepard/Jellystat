import { useEffect, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import { settingsApi } from "@/api/settings";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PasswordInput } from "@/components/ui/password-input";
import { useConfig } from "@/hooks/use-config";
import { errorMessage } from "@/lib/api";
import { Field, SettingsCard } from "../settings-ui";

/** Media server URL + API key (/api/setconfig). */
export function ServerCard() {
  const { t } = useTranslation();
  const qc = useQueryClient();
  const { data: config } = useConfig();
  const [host, setHost] = useState("");
  const [key, setKey] = useState("");

  useEffect(() => {
    if (config?.JF_HOST) setHost(config.JF_HOST);
  }, [config?.JF_HOST]);

  const save = useMutation({
    mutationFn: () => settingsApi.setConfig(host.trim(), key),
    onSuccess: () => {
      toast.success(t("SETTINGS_SAVED"));
      setKey("");
      qc.invalidateQueries({ queryKey: ["config"] });
      qc.invalidateQueries({ queryKey: ["settings", "admins"] });
    },
    onError: (e) => toast.error(errorMessage(e)),
  });

  const isEmby = config?.IS_JELLYFIN === false;

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        save.mutate();
      }}
    >
      <SettingsCard
        title={t("WS.SETTINGS_MEDIA_SERVER")}
        description={t("WS.SETTINGS_MEDIA_SERVER_DESCRIPTION")}
        footer={
          <Button type="submit" size="sm" disabled={save.isPending || !host.trim()}>
            {save.isPending && <Loader2 className="animate-spin" />}
            {t("SETTINGS_PAGE.UPDATE")}
          </Button>
        }
      >
        <Field label={t(isEmby ? "SETTINGS_PAGE.EMBY_URL" : "SETTINGS_PAGE.JELLYFIN_URL")} htmlFor="JF_HOST">
          <Input
            id="JF_HOST"
            value={host}
            onChange={(e) => setHost(e.target.value)}
            placeholder="http://127.0.0.1:8096"
            autoComplete="off"
          />
        </Field>
        <Field label={t("SETTINGS_PAGE.API_KEY")} htmlFor="JF_API_KEY" hint={t("WS.API_KEY_HINT")}>
          <PasswordInput id="JF_API_KEY" value={key} onChange={(e) => setKey(e.target.value)} autoComplete="off" />
        </Field>
      </SettingsCard>
    </form>
  );
}
